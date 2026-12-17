// F-48 Problem report, farm side: what the buyer reported, the farm's one
// reply (agree, partly or disagree, with a note and photos), Farmkeke's
// decision, and messages with the buyer and Farmkeke support. Look: 075.
import { api } from "@convex/_generated/api";
import { Reveal, Stagger } from "@/components/motion/reveal";
import type { FunctionReturnType } from "convex/server";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ItemLine, OrderTicket, Stages, type Stage } from "@/components/design/order";
import { Action, ChoiceChip, NoteField, PageHead, SectionHead, T, TopBar } from "@/components/design/primitives";
import { DArrow, DCamera, DRight } from "@/components/icons/design";
import { AttachmentStrip } from "@/features/chat/AttachmentStrip";
import { ChatThread } from "@/features/chat/ChatThread";
import { useAttachments } from "@/features/chat/useAttachments";
import { dayTime } from "@/features/orders/format";
import { errorCode, errorMessage } from "@/lib/errors";
import { formatNaira } from "@/lib/money";
import { useTheme } from "@/theme/theme";

export type FarmDispute = NonNullable<FunctionReturnType<typeof api.disputes.get>>;
export type Stance = "agrees" | "partly" | "disagrees";

const STANCES: { value: Stance; label: string }[] = [
  { value: "agrees", label: "Agree" },
  { value: "partly", label: "Partly agree" },
  { value: "disagrees", label: "Disagree" },
];

type Props = {
  d: FarmDispute;
  now: number;
  generateUploadUrl: () => Promise<string>;
  onRespond: (stance: Stance, note: string, photoIds: string[]) => Promise<unknown>;
  onSend: (body: string, photoIds: string[]) => Promise<unknown>;
};

function ReplyForm({ d, generateUploadUrl, onRespond }: Omit<Props, "onSend">) {
  const { c } = useTheme();
  const [stance, setStance] = useState<Stance | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const photos = useAttachments(generateUploadUrl, 6);

  const submit = async () => {
    if (stance === null) return setError("Choose where you stand.");
    if (note.trim().length < 5) return setError("Tell Farmkeke what happened.");
    setBusy(true);
    setError(null);
    try {
      await onRespond(stance, note.trim(), photos.ids);
    } catch (e) {
      setError(errorCode(e) === "ALREADY_RESPONDED" ? "You've already replied to this case." : errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ marginTop: 26 }}>
      <T size={20} weight={700} lh={26} ls={-3}>
        Your reply
      </T>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 16 }} accessibilityRole="radiogroup">
        {STANCES.map((st) => (
          <ChoiceChip key={st.value} label={st.label} on={stance === st.value} onPress={() => setStance(st.value)} />
        ))}
      </View>
      <NoteField
        label="What happened?"
        hideLabel
        value={note}
        onChangeText={(t) => setNote(t.slice(0, 1000))}
        placeholder="Describe what happened from your side."
        style={{ marginTop: 14 }}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add photo"
        disabled={photos.full}
        onPress={() => void photos.add()}
        style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", minHeight: 70, marginTop: 4, opacity: pressed || photos.full ? 0.6 : 1 })}
      >
        <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: c.soft, alignItems: "center", justifyContent: "center" }}>
          <DCamera size={20} color={c.accent} />
        </View>
        <View style={{ flex: 1, marginLeft: 13, alignSelf: "stretch", flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: c.rule }}>
          <T size={16} weight={600} lh={21} style={{ flex: 1 }}>
            {photos.items.length > 0 ? `Add photo (${photos.items.length} of 6)` : "Add photo"}
          </T>
          <DRight size={18} color={c.secondary} />
        </View>
      </Pressable>
      {photos.items.length > 0 ? (
        <View style={{ marginTop: 12 }}>
          <AttachmentStrip items={photos.items} onRemove={photos.remove} onRetry={photos.retry} full={photos.full} />
        </View>
      ) : null}
      {error ? (
        <T size={14} lh={19} color="danger" style={{ marginTop: 10 }}>
          {error}
        </T>
      ) : null}
      <Action label="Send reply" icon={DArrow} loading={busy} disabled={photos.uploading || photos.failed} onPress={() => void submit()} style={{ marginTop: 14 }} />
    </View>
  );
}

export function DisputeView({ d, now, generateUploadUrl, onRespond, onSend }: Props) {
  const { c } = useTheme();
  const left = d.farmReplyBy - now;
  const hours = Math.max(0, Math.floor(left / 3_600_000));
  const status =
    d.status === "resolved"
      ? "Decided"
      : d.status === "farmer_responded"
        ? "Under review"
        : d.farmReplyOverdue || left <= 0
          ? "Reply time ended"
          : `Reply needed   /   ${hours > 0 ? `${hours}h` : `${Math.max(1, Math.floor(left / 60_000))}m`} remaining`;
  const stages: Stage[] = [
    { title: `${d.consumerFirstName || "The buyer"} reported a problem`, note: dayTime(d.reportedAt), state: "done" },
    {
      title: d.farmResponse ? "You replied" : d.farmReplyOverdue ? "No reply in time" : "Your reply",
      note: d.farmResponse ? dayTime(d.farmResponse.at) : d.farmReplyOverdue ? "Farmkeke decides without it" : `By ${dayTime(d.farmReplyBy)}`,
      state: d.farmResponse || d.farmReplyOverdue ? "done" : "current",
    },
    {
      title: d.decision ? "Farmkeke decided" : "Farmkeke decides",
      note: d.decision?.at ? dayTime(d.decision.at) : "We'll notify you",
      state: d.decision ? "done" : d.status === "farmer_responded" || d.farmReplyOverdue ? "current" : "todo",
    },
  ];

  const header = (
    <View>
      <Stagger from={1}>
      <PageHead title="Problem report" detail={`${d.number}   ·   ${d.orderNumber}`} style={{ marginHorizontal: 0, marginTop: 17 }} />
      <OrderTicket art="075" eyebrow={status.toUpperCase()} title={d.reasonLabel} detail={`${formatNaira(d.amountKobo)} in question`} style={{ marginTop: 25 }} />

      {d.decision ? (
        <View style={{ marginTop: 18, borderRadius: 18, padding: 16, gap: 6, backgroundColor: c.selection }}>
          <T size={17} weight={700} lh={23}>
            {d.decision.outcome === "refunded" ? "Full refund to the buyer" : d.decision.outcome === "split" ? "Part refund to the buyer" : "No refund. You keep the payment"}
          </T>
          {d.decision.refundKobo > 0 ? (
            <T size={14} lh={19} color="secondary">
              {`Farmkeke refunded ${formatNaira(d.decision.refundKobo)}. Any part you owe comes off your next orders; see Earnings.`}
            </T>
          ) : null}
          {d.decision.note ? (
            <T size={15} lh={21}>
              {d.decision.note}
            </T>
          ) : null}
        </View>
      ) : null}

      {d.canRespond ? <ReplyForm d={d} now={now} generateUploadUrl={generateUploadUrl} onRespond={onRespond} /> : null}

      <T size={20} weight={700} lh={26} ls={-3} style={{ marginTop: 26 }}>
        Buyer's report
      </T>
      <View style={{ marginTop: 12 }}>
        {d.items.map((it, i) => (
          <ItemLine key={it.index} name={it.name} detail={`${it.affectedQuantity} of ${it.quantity} ${it.unitLabel}`} price={formatNaira(it.affectedKobo)} last={i === d.items.length - 1} />
        ))}
      </View>
      {d.note ? (
        <T size={14} lh={19} color="secondary" style={{ marginTop: 12, marginLeft: 1 }}>
          {`“${d.note}”`}
        </T>
      ) : null}
      {d.photos.length > 0 ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
          {d.photos.map((uri) => (
            <Image key={uri} source={{ uri }} style={{ width: 72, height: 72, borderRadius: 14, backgroundColor: c.soft }} contentFit="cover" />
          ))}
        </View>
      ) : null}

      {d.farmResponse ? (
        <View style={{ marginTop: 18, borderRadius: 18, padding: 16, gap: 6, backgroundColor: c.soft }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <T size={15} weight={600} lh={20} style={{ flex: 1 }}>
              Your reply
            </T>
            {d.farmResponse.stanceLabel ? (
              <T size={13} weight={600} lh={17} color={d.farmResponse.stance === "disagrees" ? "danger" : "accent"}>
                {d.farmResponse.stanceLabel}
              </T>
            ) : null}
          </View>
          <T size={15} lh={21}>
            {d.farmResponse.note}
          </T>
          {d.farmResponse.photos.length > 0 ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {d.farmResponse.photos.map((uri) => (
                <Image key={uri} source={{ uri }} style={{ width: 72, height: 72, borderRadius: 14 }} contentFit="cover" />
              ))}
            </View>
          ) : null}
        </View>
      ) : null}

      <Stages stages={stages} style={{ marginTop: 22, marginLeft: 3 }} />
      <SectionHead title="Messages" link="Open order" onLink={() => router.push({ pathname: "/farm-order/[id]", params: { id: d.orderId } })} style={{ marginTop: 8 }} />
      </Stagger>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.canvas }} edges={["top"]}>
      <Reveal index={0}>
      <TopBar brand onBack={() => (router.canGoBack() ? router.back() : router.replace("/sales"))} />
      </Reveal>
      <ChatThread
        messages={d.messages
          .map((m) => ({
            _id: m._id,
            mine: m.mine,
            body: m.body,
            photos: m.photos,
            at: m.at,
            staff: m.from === "staff",
            authorName: m.from === "staff" ? (m.authorName ?? "Farmkeke support") : m.from === "consumer" ? d.consumerFirstName || "Buyer" : null,
          }))
          .reverse()}
        loading={false}
        startAtTop
        header={header}
        empty="Messages with the buyer and Farmkeke support show here."
        canSend={d.canMessage}
        closedNote="This case is closed."
        placeholder="Message the buyer and Farmkeke"
        maxPhotos={6}
        generateUploadUrl={generateUploadUrl}
        onSend={async (body, photoIds) => {
          await onSend(body, photoIds);
        }}
      />
    </SafeAreaView>
  );
}
