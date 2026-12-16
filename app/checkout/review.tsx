// M-41 Order review (design 028), with M-42 "Buyer protection". "Place order" sends the
// orders to the farms unpaid (checkout.place: one checkout, one order per
// farm); the shopper pays one bill once the farms accept (and, for delivery,
// the deliveries are priced). Guests get a guest identity on this phone
// first, which is what lets only this phone report a problem later.
import { api } from "@convex/_generated/api";
import { useMutation } from "convex/react";
import { Image } from "expo-image";
import { router, type Href } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import type { IconComponent } from "@/components/icons";
import { Action, Link, Rule, T } from "@/components/design/primitives";
import { DAccount, DArrow, DLock, DPin, DTruck } from "@/components/icons/design";
import { BottomSheet, Notice } from "@/components/ui";
import { CheckoutShell } from "@/features/checkout/CheckoutShell";
import { useCheckoutDraft } from "@/features/checkout/draft";
import { groupByFarm, plural, useQuote } from "@/features/checkout/useQuote";
import { errorCode, errorData } from "@/lib/errors";
import { formatNaira } from "@/lib/money";
import { displayPhone, validPhone } from "@/lib/phone";
import { useEnsureIdentity } from "@/lib/session";
import { quoteItems } from "@/store/cart";
import { useTheme } from "@/theme/theme";

const PROTECTION = [
  { title: "The farm accepts", body: "You don't pay anything before that" },
  { title: "You pay your bill", body: "Within 12 hours, through Paystack" },
  { title: "A day to report", body: "Something wrong? We step in" },
];
const PROTECTION_DELIVERY = [
  { title: "The farm accepts", body: "And we price your delivery" },
  { title: "You pay your bill", body: "Products plus delivery, within 12 hours" },
  { title: "A day to report", body: "Something wrong? We step in" },
];

type Problem = { message: string; fix?: { href: Href; label: string } };

function problemFor(e: unknown, delivery: boolean): Problem {
  switch (errorCode(e)) {
    case "TOTAL_CHANGED":
      return { message: `The total changed to ${formatNaira(errorData<{ totalKobo: number }>(e).totalKobo ?? 0)} while you were checking out. Check the new total, then try again.` };
    case "NOTE_TOO_LONG":
      return { message: "Your note for the rider is too long. Keep it to 200 characters.", fix: { href: "/checkout/details", label: "Edit your note" } };
    case "EMAIL_REQUIRED":
      return { message: "Add your email so we can send your bill once the farm accepts.", fix: { href: delivery ? "/checkout/details" : "/checkout", label: "Add your email" } };
    case "TOO_MANY_UNPAID":
      return { message: "You already have unpaid orders waiting for their bill. Pay one of those first.", fix: { href: "/orders", label: "See your orders" } };
    case "FULFILMENT_NOT_OFFERED":
      return { message: "One of the farms doesn't offer this option for an item in your cart. Choose delivery or pickup again.", fix: { href: "/checkout/method", label: "Change delivery or pickup" } };
    case "AREA_NOT_SERVED":
      return { message: "We don't deliver to that area yet. Choose another area, or pick up instead.", fix: { href: "/checkout/method", label: "Change delivery or pickup" } };
    case "STREET_REQUIRED":
    case "LANDMARK_REQUIRED":
    case "ADDRESS_REQUIRED":
      return { message: "Your address is missing a street or landmark. Add it to continue.", fix: { href: "/checkout/details", label: "Add your address" } };
    case "NAME_REQUIRED":
    case "INVALID_PHONE":
    case "INVALID_EMAIL":
      return { message: "Please check your name, phone number and email.", fix: { href: "/checkout", label: "Edit contact details" } };
    case "BLOCKED":
      return { message: "This account can't place orders right now. Contact support@farmkeke.com." };
    case "RATE_LIMITED":
    case "TOO_MANY_REQUESTS":
      return { message: "You've started a lot of checkouts in the last hour. Wait a little, then try again." };
    default:
      return { message: "We couldn't place your order. Check your connection and try again. You haven't been charged." };
  }
}

export default function Review() {
  const { c } = useTheme();
  const d = useCheckoutDraft();
  const fulfilment = d.fulfilment ?? "delivery";
  const delivery = fulfilment === "delivery";
  const { quote, lines, area } = useQuote(fulfilment);
  const farms = groupByFarm(lines);
  const place = useMutation(api.checkout.place);
  const ensureIdentity = useEnsureIdentity();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [protectionOpen, setProtectionOpen] = useState(false);

  const total = quote?.totalKobo;
  const phone = validPhone(d.contact.phone);
  const farmQuote = new Map((quote?.farms ?? []).map((f) => [f.farmId as string, f]));
  const serverLine = new Map<string, NonNullable<typeof quote>["farms"][number]["lines"][number]>(
    (quote?.farms ?? []).flatMap((f) => f.lines.map((l) => [`${l.listingId}:${l.unitId}`, l] as const)),
  );

  const submit = async () => {
    if (busy || !quote || total === undefined) return;
    if (quote.changes.length > 0) return router.replace("/cart");
    setBusy(true);
    setProblem(null);
    try {
      await ensureIdentity();
      const result = await place({
        items: quoteItems(lines),
        fulfilment,
        expectedTotalKobo: total,
        address: delivery
          ? {
              street: d.address.street,
              landmark: d.address.landmark,
              serviceAreaId: area?.serviceAreaId,
              latitude: d.address.latitude,
              longitude: d.address.longitude,
              note: d.address.note.trim() || undefined,
            }
          : undefined,
        contact: { name: d.contact.name, phone: phone ? `+234${phone}` : d.contact.phone, email: d.contact.email || undefined },
        replaces: delivery ? undefined : (d.checkoutId ?? undefined),
      });
      const placed = { checkoutId: result.checkoutId as string, street: delivery ? d.address.street : undefined };
      if (result.payNow === false) {
        // Nothing to pay yet: the bill comes once the farms accept (and delivery is priced)
        d.finish(placed);
        // The checkout steps are done with: back to the tabs, then the confirmation on top
        if (router.canDismiss()) router.dismissAll();
        router.push({ pathname: "/order-placed/[checkoutId]", params: { checkoutId: placed.checkoutId } });
        return;
      }
      d.patch({ checkoutId: placed.checkoutId, placed });
      router.push({ pathname: "/checkout/pay/[checkoutId]", params: { checkoutId: placed.checkoutId } });
      setBusy(false);
    } catch (e) {
      setBusy(false);
      if (errorCode(e) === "CART_CHANGED") return router.replace("/cart");
      setProblem(problemFor(e, delivery));
    }
  };

  return (
    <CheckoutShell
      step={4}
      title="Review your order"
      footer={
        <>
          {problem ? (
            <Notice tone="error">
              <T size={14} lh={19} color="danger">
                {problem.message}
                {problem.fix ? (
                  <T size={14} weight={600} lh={19} color="danger" onPress={() => router.navigate(problem.fix!.href)}>
                    {` ${problem.fix.label}`}
                  </T>
                ) : null}
              </T>
            </Notice>
          ) : null}
          <Action label="Place order" icon={DArrow} loading={busy} disabled={!quote} onPress={() => void submit()} />
          <T size={12} lh={16} color="secondary" align="center">
            {"By placing your order you agree to the "}
            <T size={12} weight={600} lh={16} color="accent" onPress={() => router.push("/legal/terms")}>
              Terms
            </T>
            {" and "}
            <T size={12} weight={600} lh={16} color="accent" onPress={() => router.push("/legal/refunds")}>
              Refund policy
            </T>
            .
          </T>
        </>
      }
    >
      <View style={styles.who}>
        <ReviewRow
          icon={DAccount}
          title={d.contact.name}
          detail={[phone ? displayPhone(phone) : d.contact.phone, d.contact.email].filter(Boolean).join("  •  ")}
          onEdit={() => router.navigate("/checkout")}
        />
        {delivery ? (
          <ReviewRow
            icon={DTruck}
            title={[d.address.street, area?.name].filter(Boolean).join(", ")}
            detail={[d.address.landmark, d.address.note.trim()].filter(Boolean).join("  •  ")}
            onEdit={() => router.navigate("/checkout/details")}
          />
        ) : (
          <ReviewRow
            icon={DPin}
            title={farms.length > 1 ? `Collect from ${farms.length} farms` : `Collect from ${farms[0]?.farmName ?? "the farm"}`}
            detail="We’ll send the address and your 4-digit code when it’s ready."
            onEdit={() => router.navigate("/checkout/method")}
          />
        )}
      </View>

      {farms.map((g) => {
        const count = g.lines.reduce((n, l) => n + (serverLine.get(`${l.listingId}:${l.unitId}`)?.quantity ?? l.quantity), 0);
        return (
          <View key={g.farmId}>
            <T size={20} weight={700} lh={26} ls={-3} accessibilityRole="header" style={styles.farmTitle}>
              {`${count} ${count === 1 ? "item" : "items"} from ${g.farmName}`}
            </T>
            {g.lines.map((l) => {
              const sl = serverLine.get(`${l.listingId}:${l.unitId}`);
              const qty = sl?.quantity ?? l.quantity;
              return (
                <View key={`${l.listingId}:${l.unitId}`} style={styles.line}>
                  {l.imageUrl || sl?.imageUrl ? (
                    <Image source={{ uri: sl?.imageUrl ?? l.imageUrl ?? undefined }} style={[styles.thumb, { backgroundColor: c.soft }]} contentFit="cover" />
                  ) : (
                    <View style={[styles.thumb, { backgroundColor: c.soft }]} />
                  )}
                  <View style={styles.flex}>
                    <View style={styles.nameRow}>
                      <T size={16} weight={600} lh={21} numberOfLines={1} style={styles.flex}>
                        {l.name}
                      </T>
                      <T size={15} weight={700} lh={20}>
                        {formatNaira(sl?.lineTotalKobo ?? l.priceKobo * l.quantity)}
                      </T>
                    </View>
                    <T size={14} lh={19} color="secondary" style={styles.qty}>
                      {`${qty} ${qty === 1 ? l.unitSingular : l.unitPlural}`}
                    </T>
                  </View>
                  <Rule style={styles.lineRule} />
                </View>
              );
            })}
          </View>
        );
      })}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Buyer protection. How it works"
        onPress={() => setProtectionOpen(true)}
        style={[styles.guidance, { backgroundColor: c.soft }]}
      >
        <DLock size={19} color={c.accent} />
        <T size={14} lh={21} style={styles.flex}>
          {`You only pay for orders accepted within 24 hours.${delivery ? " Delivery is priced later." : ""}${farms.length > 1 ? " Each farm gets a separate order." : " Each farm gets a separate order."}`}
        </T>
      </Pressable>
      <View style={[styles.total, { backgroundColor: c.soft }]}>
        <T size={14} weight={600} lh={19} style={styles.flex}>
          {delivery ? "Products total" : "Total"}
        </T>
        <T size={18} weight={700} lh={24}>
          {total !== undefined ? formatNaira(total) : "…"}
        </T>
      </View>

      <BottomSheet visible={protectionOpen} onClose={() => setProtectionOpen(false)}>
        <T size={20} weight={700} lh={26} ls={-3} accessibilityRole="header" style={styles.sheetTitle}>
          Buyer protection
        </T>
        {(delivery ? PROTECTION_DELIVERY : PROTECTION).map((step, i) => (
          <View key={step.title} style={styles.protectionStep}>
            <View style={[styles.protectionNum, { backgroundColor: i === 0 ? c.action : c.soft }]}>
              <T size={12} weight={700} lh={16} color={i === 0 ? c.onAction : "secondary"}>
                {String(i + 1)}
              </T>
            </View>
            <View style={styles.flex}>
              <T size={16} weight={600} lh={21}>
                {step.title}
              </T>
              <T size={13} lh={17} color="secondary">
                {step.body}
              </T>
            </View>
          </View>
        ))}
        <Action label="Got it" onPress={() => setProtectionOpen(false)} style={styles.gotIt} />
      </BottomSheet>
    </CheckoutShell>
  );
}

function ReviewRow({ icon: Icon, title, detail, onEdit }: { icon: IconComponent; title: string; detail: string; onEdit: () => void }) {
  const { c } = useTheme();
  return (
    <View style={styles.row}>
      <View style={[styles.rowIcon, { backgroundColor: c.soft }]}>
        <Icon size={20} color={c.accent} />
      </View>
      <View style={styles.flex}>
        <T size={17} weight={600} lh={23} numberOfLines={1}>
          {title}
        </T>
        {detail ? (
          <T size={13} lh={17} color="secondary" numberOfLines={2} style={styles.rowDetail}>
            {detail}
          </T>
        ) : null}
      </View>
      <Link label="Edit" size={13} onPress={onEdit} style={styles.edit} />
      <Rule style={styles.rowRule} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  who: { marginTop: -2 },
  row: { minHeight: 74, flexDirection: "row", alignItems: "center", gap: 13 },
  rowIcon: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  rowDetail: { marginTop: 2 },
  edit: { alignSelf: "center" },
  rowRule: { position: "absolute", left: 55, right: 0, bottom: 0 },
  farmTitle: { marginTop: 4, marginBottom: 6 },
  line: { minHeight: 108, flexDirection: "row", alignItems: "center", gap: 16 },
  thumb: { width: 86, height: 86, borderRadius: 18 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  qty: { marginTop: 8 },
  lineRule: { position: "absolute", left: 102, right: 0, bottom: 0 },
  guidance: { borderRadius: 15, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 14 },
  total: { height: 60, borderRadius: 17, flexDirection: "row", alignItems: "center", paddingLeft: 16, paddingRight: 17 },
  sheetTitle: { marginTop: 8 },
  protectionStep: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  protectionNum: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  gotIt: { marginTop: 6 },
});
