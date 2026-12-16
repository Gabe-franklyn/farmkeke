// M-67 Report a problem: the form (disputes.open). The route (app/order/[id]/problem)
// checks the order can be reported; the sample page (app/dev/orders) draws it too.
// Look (034 / 114): reason chips, the order's items with Select, a boxed
// note, an Add photos row and a note on what happens next. Send report stays
// off until a reason, an item and a note are given.
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { ItemLine } from "@/components/design/order";
import { Page } from "@/components/design/Page";
import { Action, ChoiceChip, Guidance, NoteField, PageHead, T } from "@/components/design/primitives";
import { DCamera, DInfo, DRight } from "@/components/icons/design";
import { AttachmentStrip } from "@/features/chat/AttachmentStrip";
import { useAttachments } from "@/features/chat/useAttachments";
import { Stepper } from "@/features/product/ProductDetailView";
import { errorCode } from "@/lib/errors";
import { formatNaira } from "@/lib/money";
import { useTheme } from "@/theme/theme";
import { dayLabel } from "./format";
import type { OrderDetail } from "./useOrder";

const REASONS = [
  { reason: "missing", label: "Items missing" },
  { reason: "damaged", label: "Damaged or spoiled" },
  { reason: "wrong_item", label: "Wrong item" },
  { reason: "short", label: "Less than ordered" },
  { reason: "other", label: "Something else" },
] as const;
type Reason = (typeof REASONS)[number]["reason"];
const MAX_PHOTOS = 5;

type Errors = Partial<Record<"reason" | "items" | "note" | "form", string>>;

export function ProblemForm({ o }: { o: OrderDetail }) {
  const { c } = useTheme();
  const open = useMutation(api.disputes.open);
  const generateUploadUrl = useMutation(api.disputes.generateUploadUrl);
  const photos = useAttachments(() => generateUploadUrl({}), MAX_PHOTOS);
  const [reason, setReason] = useState<Reason | null>(null);
  const [picked, setPicked] = useState<Record<number, number>>({}); // item index → units affected
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const indexes = Object.keys(picked).map(Number);
  const atStake = o.items.reduce((sum, it) => sum + (picked[it.index] ?? 0) * it.priceKobo, 0);

  const submit = async () => {
    const e: Errors = {};
    if (!reason) e.reason = "Choose what went wrong.";
    if (indexes.length === 0) e.items = "Tick the items affected.";
    if (!note.trim()) e.note = "Tell us what happened, in a sentence or two.";
    setErrors(e);
    if (Object.keys(e).length > 0 || photos.uploading) return;
    setBusy(true);
    try {
      const { number } = await open({
        orderId: o._id as Id<"orders">,
        reason: reason!,
        itemIndexes: indexes,
        itemQuantities: indexes.map((i) => picked[i]!),
        note: note.trim(),
        photoIds: photos.ids,
      });
      router.replace({ pathname: "/order/[id]/problem-sent", params: { id: o._id, number } });
    } catch (err) {
      setBusy(false);
      const code = errorCode(err);
      setErrors({
        form:
          code === "ALREADY_REPORTED"
            ? "You've already reported a problem with this order."
            : code === "ORDER_CLOSED" || code === "REPORT_WINDOW_CLOSED"
              ? "This order can't be reported any more: the farm has already been paid. Contact support and we'll help."
              : code === "NOTE_TOO_LONG"
                ? "That's a bit long. Keep it under 2,000 characters."
                : "We couldn't send your report. Check your connection and try again.",
      });
    }
  };

  const complete = reason !== null && indexes.length > 0 && note.trim().length > 0;
  const detail = [o.number, o.farmName, o.deliveredAt ? `${o.fulfilment === "pickup" ? "Collected" : "Delivered"} ${dayLabel(o.deliveredAt)}` : null].filter(Boolean).join("   ·   ");

  return (
    <Page
      brand
      onBack={() => (router.canGoBack() ? router.back() : router.replace({ pathname: "/order/[id]", params: { id: o._id } }))}
      footer={
        <>
          {errors.form ? (
            <T size={14} lh={19} color="danger">
              {errors.form}
            </T>
          ) : null}
          <Action label="Send report" loading={busy} disabled={!complete || photos.uploading} onPress={() => void submit()} />
        </>
      }
    >
      <PageHead title="Report a problem" detail={detail} />

      <T size={20} weight={700} lh={26} ls={-3} style={{ marginTop: 35, marginHorizontal: 20 }}>
        What went wrong?
      </T>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 16, marginHorizontal: 20 }} accessibilityRole="radiogroup">
        {REASONS.map((r) => (
          <ChoiceChip
            key={r.reason}
            label={r.label}
            on={reason === r.reason}
            onPress={() => {
              setReason(r.reason);
              setErrors((x) => ({ ...x, reason: undefined }));
            }}
          />
        ))}
      </View>
      {errors.reason ? (
        <T size={13} lh={18} color="danger" style={{ marginTop: 6, marginHorizontal: 20 }}>
          {errors.reason}
        </T>
      ) : null}

      <T size={20} weight={700} lh={26} ls={-3} style={{ marginTop: 27, marginHorizontal: 20 }}>
        Which items?
      </T>
      <View style={{ marginTop: 12, marginHorizontal: 20 }}>
        {o.items.map((it, n) => {
          const on = picked[it.index] !== undefined;
          return (
            <View key={it.index}>
              <ItemLine
                name={it.name}
                detail={`${it.quantity} ${it.unitLabel}`}
                price={formatNaira(it.lineTotalKobo)}
                imageUrl={it.imageUrl}
                last={n === o.items.length - 1 && !(on && it.quantity > 1)}
                trailing={
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: on }}
                    accessibilityLabel={`${it.name}: ${on ? "selected" : "select"}`}
                    hitSlop={10}
                    onPress={() => {
                      setPicked((p) => {
                        const next = { ...p };
                        if (on) delete next[it.index];
                        else next[it.index] = it.quantity;
                        return next;
                      });
                      setErrors((x) => ({ ...x, items: undefined }));
                    }}
                  >
                    <T size={13} weight={600} lh={17} color="accent">
                      {on ? "Selected ✓" : "Select"}
                    </T>
                  </Pressable>
                }
              />
              {on && it.quantity > 1 ? (
                <View style={{ flexDirection: "row", alignItems: "center", marginLeft: 102, paddingVertical: 10, gap: 12, borderBottomWidth: 1, borderBottomColor: c.rule }}>
                  <T size={14} lh={19} color="secondary" style={{ flex: 1 }}>
                    How many {it.unitPlural} were affected?
                  </T>
                  <Stepper value={picked[it.index]!} min={1} max={it.quantity} label={it.unitPlural} onChange={(q) => setPicked((p) => ({ ...p, [it.index]: q }))} />
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
      {errors.items ? (
        <T size={13} lh={18} color="danger" style={{ marginTop: 6, marginHorizontal: 20 }}>
          {errors.items}
        </T>
      ) : null}
      {atStake > 0 ? (
        <T size={14} lh={19} color="secondary" style={{ marginTop: 8, marginHorizontal: 20 }}>
          Amount in question: <T size={14} weight={600} lh={19}>{formatNaira(atStake)}</T> (delivery isn't included)
        </T>
      ) : null}

      <NoteField
        label="What happened?"
        value={note}
        onChangeText={(t) => {
          setNote(t);
          if (errors.note) setErrors((x) => ({ ...x, note: undefined }));
        }}
        placeholder="Describe what was wrong and how many items were affected."
        maxLength={2000}
        error={errors.note}
        style={{ marginTop: 8, marginHorizontal: 20 }}
      />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Add photos. Optional, up to ${MAX_PHOTOS} photos`}
        disabled={photos.full}
        onPress={() => void photos.add()}
        style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", marginTop: 14, marginHorizontal: 20, minHeight: 70, opacity: pressed || photos.full ? 0.6 : 1 })}
      >
        <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: c.soft, alignItems: "center", justifyContent: "center" }}>
          <DCamera size={20} color={c.text} />
        </View>
        <View style={{ flex: 1, marginLeft: 13, alignSelf: "stretch", justifyContent: "center", borderBottomWidth: 1, borderBottomColor: c.rule, flexDirection: "row", alignItems: "center" }}>
          <View style={{ flex: 1 }}>
            <T size={16} weight={600} lh={21}>
              Add photos
            </T>
            <T size={13} lh={17} color="secondary" style={{ marginTop: 3 }}>
              {photos.items.length > 0 ? `${photos.items.length} of ${MAX_PHOTOS} added` : `Optional • Up to ${MAX_PHOTOS} photos`}
            </T>
          </View>
          <DRight size={18} color={c.secondary} />
        </View>
      </Pressable>
      {photos.items.length > 0 ? (
        <View style={{ marginTop: 12, marginHorizontal: 20 }}>
          <AttachmentStrip items={photos.items} onRemove={photos.remove} onRetry={photos.retry} full={photos.full} />
        </View>
      ) : null}

      <Guidance icon={DInfo} style={{ marginTop: 4, marginHorizontal: 20 }}>
        The farm can reply. We usually decide within 24 hours and issue any refund due.
      </Guidance>
    </Page>
  );
}
