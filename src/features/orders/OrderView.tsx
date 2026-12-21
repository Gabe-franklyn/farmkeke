// The order screen's three faces: tracking (M-63, with the pickup code card
// and the next step), ended early (M-71), and view-only (Find my order on
// another phone). app/order/[id] loads the order; app/dev/orders draws sample
// orders with it.
import { api } from "@convex/_generated/api";
import { successFeedback } from "@/lib/haptics";
import type { Id } from "@convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState, type ReactNode } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronRight, Clock, CloseCircle, Eye, type IconComponent } from "@/components/icons";
import { Reveal, Stagger } from "@/components/motion/reveal";
import { Avatar, Button, ScreenHeader, StatusBadge, StatusScreen, Text, Timeline } from "@/components/ui";
import { formatHours } from "@/lib/hours";
import { formatNaira } from "@/lib/money";
import { phoneContact } from "@/lib/phoneContact";
import { colors, radii, spacing } from "@/theme/tokens";
import { fonts } from "@/theme/typography";
import { dayLabel, dayTime, shortName } from "./format";
import { PickupQr } from "./PickupQr";
import { badge, ENDED, RANK } from "./status";
import { orderSteps } from "./steps";
import { canSendReport, type OrderDetail } from "./useOrder";
import { themed, useScheme, useTheme } from "@/theme/theme";
import { ItemLine, OrderTicket, Receipt, Stages, type Stage } from "@/components/design/order";
import { Eyebrow, Link, NavRow, T, Title, TopBar } from "@/components/design/primitives";
import { DCard, DLock, DPin, DTruck } from "@/components/icons/design";
import type { ArtworkId } from "@/theme/artwork.generated";

const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;

export function OrderView({ order: o }: { order: OrderDetail }) {
  return o.viewOnly ? <ViewOnly o={o} /> : ENDED.includes(o.status) ? <Ended o={o} /> : <Tracking o={o} />;
}

// ---------------------------------------------------------------------------
// M-63 (designs 031, 106–113): the order number, the illustrated status ticket
// with what happens next and its action, then the rider, the pickup code, the
// collection point, the progress stages, the items and the receipt.

type Next = { title: string; body: string; action?: { label: string; onPress: () => void; loading?: boolean }; secondary?: { label: string; onPress: () => void; danger?: boolean } };

/** Which illustrated ticket a state uses (Integration/Artwork.json). */
function ticketArt(o: OrderDetail, payToken: string | null): ArtworkId {
  const pickup = o.fulfilment === "pickup";
  const r = RANK[o.status] ?? 0;
  if (o.status === "disputed") return "112";
  if (o.status === "completed") return "109";
  if (o.status === "collected") return "108";
  if (!o.paid) return payToken ? (pickup ? "107" : "106") : r <= 1 ? "113" : pickup ? "107" : "106";
  if (pickup) return o.canMarkCollected ? "110" : "111";
  return "031";
}

function Tracking({ o }: { o: OrderDetail }) {
  const { c } = useTheme();
  const pickup = o.fulfilment === "pickup";
  const payToken = o.bill?.state === "ready_to_pay" ? o.bill.payToken : null;
  const next = useNext(o, payToken);
  const riderPhone = phoneContact(o.rider?.phone);
  const back = () => (router.canGoBack() ? router.back() : router.replace("/orders"));
  const stages: Stage[] = orderSteps(o, undefined).map((step) => ({
    title: step.title,
    note: typeof step.detail === "string" ? step.detail : undefined,
    state: step.state,
  }));

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.canvas }]}>
      <Reveal index={0}>
      <TopBar brand onBack={back} right={<Link label="Message" onPress={() => router.push({ pathname: "/order/[id]/chat", params: { id: o._id } })} />} />
      </Reveal>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Stagger from={1}>
        <Title size={32} style={styles.number}>
          {o.number}
        </Title>
        <T size={15} lh={20} color="secondary" style={styles.subtitle}>
          {`${o.farmName}   ·   ${pickup ? "Farm pickup" : "Home delivery"}`}
        </T>

        <OrderTicket art={ticketArt(o, payToken)} eyebrow="Order status" title={next.title} detail={next.body} action={next.action} style={styles.ticket} />
        {next.secondary ? (
          <Link label={next.secondary.label} color={next.secondary.danger ? "danger" : "accent"} align="center" onPress={next.secondary.onPress} style={styles.secondary} />
        ) : null}

        {o.rider ? (
          <NavRow
            icon={DTruck}
            title={shortName(o.rider.name)}
            subtitle="Your Farmkeke rider"
            right={riderPhone ? <Link label="Call" size={13} onPress={riderPhone.call} style={styles.center} /> : undefined}
          />
        ) : null}

        {pickup && o.paid && o.pickupCode ? <CodeCard o={o} /> : null}
        {pickup && o.collectFrom ? <CollectFrom o={o} /> : null}

        <T size={20} weight={700} lh={26} ls={-3} accessibilityRole="header" style={styles.section}>
          Order progress
        </T>
        <Stages stages={stages} style={styles.stages} />

        <Items o={o} />

        {!pickup && o.address ? (
          <NavRow
            icon={DPin}
            title={[o.address.street, o.address.areaName ?? o.address.lga].filter(Boolean).join(", ")}
            subtitle={[o.address.landmark, o.address.note].filter(Boolean).join(" · ") || "Delivery address"}
          />
        ) : null}
        <Payment o={o} />

        <View style={styles.help}>
          {o.disputeId ? (
            <Link label="View your problem report" align="center" onPress={() => router.push({ pathname: "/order/[id]/dispute", params: { id: o._id } })} />
          ) : canSendReport(o) && next.secondary?.label !== "Report a problem" ? (
            <Link label="Report a problem" color="danger" align="center" onPress={() => router.push({ pathname: "/order/[id]/problem", params: { id: o._id } })} />
          ) : null}
          <Link label="Contact Farmkeke support" align="center" onPress={() => router.push({ pathname: "/support", params: { orderId: o._id } })} />
        </View>
        </Stagger>
      </ScrollView>
    </SafeAreaView>
  );
}

/** The pickup code (110, 111): four digit tiles and the handover note; tap to enlarge. */
function CodeCard({ o }: { o: OrderDetail }) {
  const { c } = useTheme();
  const code = o.pickupCode!;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Your pickup code ${code.split("").join(" ")}. Open it full screen`}
      onPress={() => router.push({ pathname: "/order/[id]/code", params: { id: o._id } })}
      style={styles.code}
    >
      <Eyebrow>Your pickup code</Eyebrow>
      <View style={styles.digits}>
        {code.split("").map((d, i) => (
          <View key={i} style={[styles.digit, { backgroundColor: c.soft }]}>
            <T size={28} weight={700} lh={31} ls={-3}>
              {d}
            </T>
          </View>
        ))}
      </View>
      <View style={[styles.guidance, { backgroundColor: c.soft }]}>
        <DLock size={19} color={c.accent} />
        <T size={14} lh={19} style={styles.flex}>
          Share only at handover. Tap the code to enlarge.
        </T>
      </View>
    </Pressable>
  );
}

/** What happens next for this order: the ticket's title, message and actions. */
function useNext(o: OrderDetail, payToken: string | null): Next {
  const pickup = o.fulfilment === "pickup";
  const r = RANK[o.status] ?? 0;
  const rider = o.rider ? shortName(o.rider.name).split(" ")[0] : null;
  const markArrived = useMutation(api.orders.consumer.markArrived);
  const markCollected = useMutation(api.orders.consumer.markCollected);
  const confirmReceipt = useMutation(api.orders.consumer.confirmReceipt);
  const [busy, setBusy] = useState(false);
  const confirm = async (run: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await run();
      // Received or collected: the farm's payment is released
      successFeedback();
    } finally {
      setBusy(false);
    }
  };
  const report = () => router.push({ pathname: "/order/[id]/problem", params: { id: o._id } });
  const until = o.reportBy ? dayTime(o.reportBy) : null;
  const reportLine = !o.canReport
    ? "Something wrong? Send a report to Farmkeke support."
    : until
      ? `Check your items. Report anything wrong by ${until}.`
      : o.escrow === "held"
        ? "Check your items. You can still report a problem before the farm is paid."
        : "Check your items. Something wrong? Report a problem.";
  const reportSecondary = canSendReport(o) ? { label: "Report a problem", onPress: report, danger: true } : undefined;

  if (o.canConfirmReceipt) {
    return {
      title: pickup ? "Did you get everything?" : "Did everything arrive?",
      body: "Check every item. All good? Confirm it, and Farmkeke pays the farm. Something wrong? Report a problem instead.",
      action: { label: "Yes, I’ve received it", loading: busy, onPress: () => void confirm(() => confirmReceipt({ orderId: o._id as Id<"orders"> })) },
      secondary: reportSecondary,
    };
  }
  if (o.status === "completed") {
    return {
      title: "Order complete",
      body: "Thank you for buying directly from the farm.",
      action: o.reviewed
        ? { label: `Buy again from ${o.farmName}`, onPress: () => router.push(`/farm/${o.farmId}`) }
        : { label: "Rate your order", onPress: () => router.push({ pathname: "/order/[id]/review", params: { id: o._id } }) },
    };
  }
  if (o.status === "disputed") {
    return {
      title: "Report in review",
      body: "We’ll review the farm’s reply and update you on any refund.",
      action: { label: "Follow this case", onPress: () => router.push({ pathname: "/order/[id]/dispute", params: { id: o._id } }) },
    };
  }
  if (!o.paid) {
    if (payToken) {
      const payBy = o.bill!.payBy ? dayTime(o.bill!.payBy) : "the time on your bill";
      return {
        title: pickup ? "Pickup bill ready" : "Your bill is ready",
        body: pickup
          ? `Pay by ${payBy}. Your pickup code appears once payment clears and the order is ready.`
          : `Delivery included. Pay by ${payBy} to keep your order.`,
        action: { label: `Pay ${formatNaira(o.bill!.totalKobo)}`, onPress: () => router.push({ pathname: "/pay/[token]", params: { token: payToken } }) },
      };
    }
    return {
      title: r <= 1 ? "Waiting for the farm" : "Pricing your delivery",
      body: r <= 1 ? "No payment yet. Once the farm accepts, you’ll have 12 hours to pay your bill." : "Nothing to pay yet. We’ll send your bill once a rider is arranged. You’ll have 12 hours to pay.",
    };
  }
  if (pickup) {
    if (o.status === "collected") return { title: "Collected", body: reportLine, secondary: reportSecondary };
    if (o.canMarkCollected) {
      return {
        title: "Ready for pickup",
        body: "Check your items before you leave. Confirm once you have everything.",
        action: { label: "Collected", loading: busy, onPress: () => void confirm(() => markCollected({ orderId: o._id as Id<"orders"> })) },
      };
    }
    if (r >= 4.5) {
      return {
        title: "Ready to collect",
        body: `${o.collectBy ? `Collect by ${dayLabel(o.collectBy)}. ` : ""}Only share your pickup code when collecting your order.`,
        action: o.pickupCode ? { label: "Show pickup code", onPress: () => router.push({ pathname: "/order/[id]/code", params: { id: o._id } }) } : undefined,
      };
    }
    return { title: `${o.farmName} accepted`, body: "We’ll tell you when it’s ready to collect." };
  }
  if (o.canMarkArrived && o.status === "out_for_delivery") {
    return {
      title: "Out for delivery",
      body: `${rider ?? "Your rider"} is bringing your order. Check everything before confirming receipt.`,
      action: { label: "It’s arrived", loading: busy, onPress: () => void confirm(() => markArrived({ orderId: o._id as Id<"orders"> })) },
    };
  }
  if (o.canMarkArrived) {
    return {
      title: "A rider brings it",
      body: "We’ll let you know when it’s on its way. Already in your hands? Tell us it arrived.",
      action: { label: "It’s arrived", loading: busy, onPress: () => void confirm(() => markArrived({ orderId: o._id as Id<"orders"> })) },
    };
  }
  if (o.status === "delivered") return { title: "Delivered", body: reportLine, secondary: reportSecondary };
  return { title: r <= 1 ? "Waiting for the farm" : "A rider brings it", body: "We’ll let you know when it’s on its way." };
}

function CollectFrom({ o }: { o: OrderDetail }) {
  const f = o.collectFrom!;
  const place = [f.address, f.lga].filter(Boolean).join(", ");
  const hours = f.hours && f.hours.length > 0 ? formatHours(f.hours) : null;
  return (
    <NavRow
      icon={DPin}
      title={f.farmName}
      subtitle={[place, hours].filter(Boolean).join(" • ")}
      right={
        <Link
          label="Directions"
          size={13}
          onPress={() => void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${f.farmName}, ${[f.address, f.lga, f.state].filter(Boolean).join(", ")}`)}`)}
          style={styles.center}
        />
      }
    />
  );
}

function Items({ o }: { o: OrderDetail }) {
  const delivery = o.fulfilment === "delivery";
  const rows = [
    { label: "Products", value: formatNaira(o.itemsTotalKobo) },
    delivery
      ? { label: "Delivery", value: o.deliveryPricedAt || o.paid ? formatNaira(o.deliveryFeeKobo) : "Priced after acceptance" }
      : { label: "Pickup", value: "No fee" },
    { label: o.paid ? "Total" : o.deliveryPricedAt || !delivery ? "Total to pay" : "Products total", value: formatNaira(o.totalKobo), total: true },
  ];
  return (
    <View>
      <T size={20} weight={700} lh={26} ls={-3} accessibilityRole="header" style={styles.section}>
        Items
      </T>
      <View style={styles.items}>
        {o.items.map((it, i) => (
          <ItemLine
            key={it.index}
            name={it.name}
            detail={`${it.quantity} ${it.quantity === 1 ? it.unitSingular : it.unitPlural}`}
            price={formatNaira(it.lineTotalKobo)}
            imageUrl={it.imageUrl}
            last={i === o.items.length - 1}
          />
        ))}
      </View>
      <Receipt rows={rows} style={styles.receipt} />
    </View>
  );
}

function Line({ label, value, bold = false }: { label: string; value: string; bold?: boolean }) {
  useScheme();
  return (
    <View style={styles.line}>
      <Text variant={bold ? "bodyMedium" : "caption"} style={bold && styles.semibold}>
        {label}
      </Text>
      <Text variant={bold ? "bodyMedium" : "caption"} style={bold && styles.bold}>
        {value}
      </Text>
    </View>
  );
}

function Payment({ o }: { o: OrderDetail }) {
  // Farmkeke holds the farm's share until the order is confirmed (before 12
  // Dec 2026, Paystack split it at once). Refunds come from Farmkeke.
  const [title, sub] =
    o.escrow === "refunded"
      ? [`${formatNaira(o.totalKobo)} refunded to you`, "Back to how you paid"]
      : o.escrow === "split"
        ? ["Part refunded", "See the refund for details"]
        : o.paid
          ? [`${formatNaira(o.totalKobo)} paid`, o.paidAt ? `Paid ${dayTime(o.paidAt)}` : "Paid by card or bank"]
          : o.bill?.state === "ready_to_pay"
            ? [`Bill ready: ${formatNaira(o.bill.totalKobo)}`, o.bill.payBy ? `Pay by ${dayTime(o.bill.payBy)}` : "Pay from your bill"]
            : o.bill?.state === "waiting_for_price"
              ? ["Nothing to pay yet", o.fulfilment === "delivery" ? "We'll send your bill once the delivery is priced" : "We'll send your bill once the farm accepts"]
              : ["Payment pending", "We'll update this once your payment is confirmed"];
  const refundable = o.hasRefund;
  return (
    <NavRow
      icon={DCard}
      title={title}
      subtitle={sub}
      onPress={refundable ? () => router.push({ pathname: "/order/[id]/refund", params: { id: o._id } }) : undefined}
      right={refundable ? <Link label="View refund" size={13} style={styles.center} /> : <View />}
      last
    />
  );
}

function Row({ icon: Icon, label, title, detail, onPress, link }: { icon: IconComponent; label: string; title: string; detail?: string; onPress?: () => void; link?: string }) {
  useScheme();
  return (
    <Pressable disabled={!onPress} onPress={onPress} accessibilityRole={onPress ? "button" : undefined} style={[styles.card, styles.row]}>
      <View style={styles.rowIcon}>
        <Icon size={20} color={colors.forest} />
      </View>
      <View style={styles.flex}>
        <Text variant="small">{label}</Text>
        <Text variant="label">{title}</Text>
        {detail ? <Text variant="small">{detail}</Text> : null}
      </View>
      {link ? (
        <Text variant="label" color={colors.limeInk}>
          {link}
        </Text>
      ) : null}
    </Pressable>
  );
}

function HelpRow({ icon: Icon, label, onPress }: { icon: IconComponent; label: string; onPress: () => void }) {
  useScheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.help, pressed && styles.helpPressed]}>
      <Icon size={20} color={colors.forest} />
      <Text variant="bodyMedium" style={styles.flex}>
        {label}
      </Text>
      <ChevronRight size={18} color={colors.inkMuted} />
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// M-71 Order declined or expired

// The backend keeps the farm's reason as a code
const DECLINED_BECAUSE: Record<string, string> = {
  out_of_stock: "The farm ran out of what you ordered.",
  cannot_deliver_in_time: "The farm couldn't prepare it in time.",
};

function Ended({ o }: { o: OrderDetail }) {
  useScheme();
  const title = o.status === "declined" ? `${o.farmName} couldn't take this order` : o.status === "expired" ? `${o.farmName} didn't accept in time` : o.cancelReason === "bill_not_paid" ? "The bill wasn't paid in time" : "This order was cancelled";
  const reason =
    o.status === "declined" && o.declineReason && DECLINED_BECAUSE[o.declineReason]
      ? DECLINED_BECAUSE[o.declineReason]
      : o.status === "expired"
        ? "Farms have 24 hours to accept an order. This one ran out of time."
        : "";
  const money = o.escrow === "none" ? "You weren't charged for this order." : o.escrow === "refunded" ? `${formatNaira(o.totalKobo)} has been refunded to you in full.` : `Farmkeke is refunding your ${formatNaira(o.totalKobo)} in full. Banks usually take 3 to 10 working days to show it.`;
  return (
    <StatusScreen
      icon={o.status === "expired" ? Clock : CloseCircle}
      tone="pending"
      header={<ScreenHeader title={`Order ${o.number}`} onBack={() => (router.canGoBack() ? router.back() : router.replace("/orders"))} />}
      title={title}
      message={[reason, money].filter(Boolean).join(" ")}
      actions={
        <>
          {o.hasRefund ? <Button label="View refund" variant="dark" size="large" pill fullWidth onPress={() => router.push({ pathname: "/order/[id]/refund", params: { id: o._id } })} /> : null}
          <Button label="Shop similar items" size="large" pill fullWidth variant={o.hasRefund ? "ghost" : "primary"} onPress={() => router.push(o.items[0] ? `/product/${o.items[0].listingId}` : "/home")} />
        </>
      }
    >
      <Text variant="small" align="center">
        {o.farmName} · {plural(o.items.length, "item")} · Ordered {dayLabel(o.placedAt)}
      </Text>
    </StatusScreen>
  );
}

// ---------------------------------------------------------------------------
// View only (Find my order on another phone)

function ViewOnly({ o }: { o: OrderDetail }) {
  useScheme();
  const b = badge(o.status, o.fulfilment, o.paid);
  return (
    <SafeAreaView style={styles.screen}>
      <ScreenHeader title="Order" />
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Stagger from={1}>
        <View style={styles.viewOnly}>
          <Eye size={22} color={colors.pendingInk} />
          <View style={styles.flex}>
            <Text variant="label" color={colors.pendingInk}>
              You're viewing this order
            </Text>
            <Text variant="small" color={colors.pendingInk}>
              To report a problem, open it on the phone you ordered on{o.linkEmailHint ? `, or create an account with ${o.linkEmailHint}` : ""}.
            </Text>
          </View>
        </View>
        <View style={styles.hero}>
          <Text variant="title" style={styles.number}>
            {o.number}
          </Text>
          <Text variant="caption">
            {o.farmName} · Ordered {dayLabel(o.placedAt)}
          </Text>
          <StatusBadge label={b.label} tone={b.tone} />
        </View>
        <View style={styles.card}>
          <Timeline steps={orderSteps(o, undefined)} />
        </View>
        <Items o={o} />
        {o.linkEmailHint ? <Button label="Create an account" variant="dark" size="large" pill fullWidth onPress={() => router.push("/create-account")} /> : null}
        </Stagger>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = themed(() => (StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1 },
  medium: { fontFamily: fonts.medium },
  semibold: { fontFamily: fonts.semibold },
  bold: { fontFamily: fonts.bold },
  body: { paddingHorizontal: 20, paddingBottom: 32 },
  subtitle: { marginTop: 11, marginLeft: 1 },
  ticket: { marginTop: 25 },
  secondary: { marginTop: 16 },
  center: { alignSelf: "center" },
  section: { marginTop: 14 },
  stages: { marginTop: 16 },
  items: { marginTop: 8 },
  receipt: { marginTop: 8, marginBottom: 6 },
  code: { marginTop: 20, gap: 0 },
  digits: { marginTop: 15, flexDirection: "row", gap: 10 },
  digit: { flex: 1, height: 68, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  guidance: { marginTop: 20, borderRadius: 15, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 13 },
  help: { marginTop: 22, gap: 20 },
  hero: { gap: spacing.xs, paddingBottom: spacing.xs },
  number: { marginTop: 27, lineHeight: 35 },
  badges: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: spacing.xs, marginTop: spacing.xxs },
  bill: { flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg, borderRadius: radii.lg + 4, backgroundColor: colors.pendingSoft },
  card: { backgroundColor: colors.white, borderRadius: radii.lg + 4, padding: spacing.lg, gap: spacing.sm },
  next: { gap: spacing.xs },
  nextDark: { backgroundColor: colors.forest, borderRadius: radii.lg + 4, padding: spacing.lg },
  nextAction: { marginTop: spacing.md },
  stackedActions: { gap: spacing.sm },
  codeRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  digitText: { fontFamily: fonts.displayBold, fontSize: 27, lineHeight: 32, color: colors.forest },
  qr: { padding: 6, borderRadius: radii.md, backgroundColor: colors.white },
  rider: { flexDirection: "row", alignItems: "center", gap: spacing.md, marginTop: spacing.sm, padding: spacing.md, borderRadius: radii.md, backgroundColor: colors.surfaceSoft },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginTop: spacing.xs },
  item: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  thumb: { width: 48, height: 48, borderRadius: radii.md, backgroundColor: colors.placeholder },
  totals: { gap: spacing.xs, paddingTop: spacing.md, marginTop: spacing.xs, borderTopWidth: 1, borderTopColor: colors.line },
  line: { flexDirection: "row", justifyContent: "space-between", gap: spacing.md },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  rowIcon: { width: 40, height: 40, borderRadius: radii.md, backgroundColor: colors.tint, alignItems: "center", justifyContent: "center" },
  helpPressed: { backgroundColor: colors.surfaceSoft },
  viewOnly: { flexDirection: "row", gap: spacing.md, padding: spacing.lg, borderRadius: radii.lg + 4, backgroundColor: colors.pendingSoft },
})));
