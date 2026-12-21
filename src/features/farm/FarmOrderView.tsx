// F-41 to F-47: one order as the farm sees it. Where it's up to on the
// illustrated ticket; what the farm earns; the items; the buyer and how it
// leaves the farm; and the order's history. Since 22 Nov 2026 the farm only
// accepts or declines: Farmkeke sends the rider and marks the delivery, and
// for pickup at the farm, scanning the buyer's code is the one optional step.
// The step and its button sit on the illustrated ticket (072, 116, 117). The
// route gives it the order and the actions.
import { api } from "@convex/_generated/api";
import { Reveal, Stagger } from "@/components/motion/reveal";
import type { FunctionReturnType } from "convex/server";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { ItemLine, OrderTicket, Receipt, Stages, type Stage } from "@/components/design/order";
import { Action, Guidance, Link, NavRow, PageHead, SectionHead, T, TopBar } from "@/components/design/primitives";
import { DChat, DClock, DHelp, DInfo, DPhone, DSupport, DTruck } from "@/components/icons/design";
import type { TimelineStep } from "@/components/ui";
import { dayTime } from "@/features/orders/format";
import { errorCode, errorMessage } from "@/lib/errors";
import { formatNaira } from "@/lib/money";
import { phoneContact } from "@/lib/phoneContact";
import { showToast } from "@/store/toast";
import type { ArtworkId } from "@/theme/artwork.generated";
import { useTheme } from "@/theme/theme";
import { CodeSheet, DeclineSheet } from "./OrderSheets";
import { DECLINE_REASONS, farmBadge, type DeclineReason } from "./status";

export type FarmOrder = NonNullable<FunctionReturnType<typeof api.orders.farmer.get>>;

export type FarmOrderActions = {
  accept: () => Promise<unknown>;
  decline: (reason: DeclineReason, note?: string) => Promise<unknown>;
  collect: (code: string) => Promise<unknown>;
};

const ENDED = ["declined", "expired", "cancelled"];
type Step = { title: string; note: string; button?: string; sheet?: "code"; run?: keyof FarmOrderActions; done?: string };

function stepFor(o: FarmOrder): Step | null {
  const atFarm = o.fulfilment === "pickup" && o.pickupPoint === null;
  switch (o.next) {
    case "accept":
      return {
        title: "Accept this order",
        note: o.fulfilment === "delivery" ? "We send a rider and bill the buyer once you accept." : "We bill the buyer once you accept, then they collect it from you.",
        button: "Accept order",
        run: "accept",
        done: "Order accepted",
      };
    case "waiting_for_payment":
      return { title: "Bill sent to the buyer", note: atFarm ? "They collect it once it's paid. Farmkeke holds your share and pays you once they confirm." : "A Farmkeke rider collects it once it's paid." };
    case "rider_collecting":
      return {
        title: "A Farmkeke rider collects it",
        note: o.rider ? `${o.rider.name} collects${o.riderCollectAt ? ` ${dayTime(o.riderCollectAt)}` : " soon"}. Have the order packed and ready.` : "We'll tell you who's coming and when. Have the order packed and ready.",
      };
    case "confirm_collection":
      return {
        title: "Buyer collecting",
        note: `${o.collectBy ? `Collect by ${dayTime(o.collectBy)}. ` : ""}Scan or enter the buyer's code at handover.`,
        button: "Scan pickup code",
        sheet: "code",
      };
    default:
      // After the hand-over there's nothing for the farm to do; say where it's up to
      if (o.status === "out_for_delivery" || o.status === "with_rider" || o.status === "at_pickup_point") return { title: "On its way", note: "The buyer has paid and Farmkeke holds your share. You're paid once they confirm it arrived well." };
      if (o.status === "delivered" || o.status === "collected") return { title: "With the buyer", note: o.payout ? "Once they confirm it arrived well, Farmkeke pays your share to your bank." : "They can report a problem for a day. Then the order closes." };
      if (o.status === "completed") return { title: "Order complete", note: o.endedAt ? `Closed ${dayTime(o.endedAt)}` : "Nothing more to do." };
      return null;
  }
}

function history(o: FarmOrder): TimelineStep[] {
  const t = (ms: number | null | undefined) => (ms ? dayTime(ms) : undefined);
  const pickup = o.fulfilment === "pickup";
  if (ENDED.includes(o.status)) {
    const title = o.status === "declined" ? "You declined" : o.status === "expired" ? "Expired without a reply" : "Cancelled";
    return [
      { key: "in", title: "Order received", detail: t(o.placedAt), state: "done" },
      { key: "end", title, detail: t(o.endedAt), state: "current" },
    ];
  }
  // Held payments (12 Dec 2026): Farmkeke holds the share once the shopper
  // pays, and pays the farm once the order is confirmed. Before then, Paystack
  // sent the farm its share the moment the shopper paid. Every order not paid
  // yet will be held.
  const held = o.payout !== null || o.paidAt === null;
  const raw: { key: string; title: string; at: number | null }[] = [
    { key: "in", title: "Order received", at: o.placedAt },
    { key: "accepted", title: "Accepted", at: o.acceptedAt },
    { key: "paid", title: held ? "Paid by the buyer, held by Farmkeke" : "Paid to your bank", at: o.paidAt },
    // Older orders (before 22 Nov 2026) went through preparing and packed
    ...(o.preparingAt !== null ? [{ key: "preparing", title: "Preparing", at: o.preparingAt }] : []),
    ...(o.packedAt !== null ? [{ key: "packed", title: "Packed", at: o.packedAt }] : []),
    ...(o.fulfilment === "delivery" && o.readyAt !== null ? [{ key: "ready", title: "Ready for the rider", at: o.readyAt }] : []),
    ...(pickup
      ? [
          // Ready to collect as soon as it's accepted; the buyer's days start once it's paid
          { key: "ready", title: "Ready to collect", at: o.paid ? (o.readyAt ?? o.paidAt) : null },
          { key: "collected", title: "Collected by the buyer", at: o.deliveredAt },
        ]
      : [
          { key: "out", title: "With the rider", at: o.outForDeliveryAt },
          { key: "delivered", title: "Delivered", at: o.deliveredAt },
        ]),
    ...(held
      ? [
          { key: "confirmed", title: "Confirmed by the buyer", at: o.payout?.confirmedAt ?? null },
          { key: "payout", title: "Paid to your bank", at: o.payout?.paidAt ?? null },
        ]
      : // A day after delivery or collection with no problem reported
        [{ key: "closed", title: "Closed", at: o.status === "completed" ? o.endedAt : null }]),
  ];
  const current = raw.findIndex((s) => s.at === null);
  return raw.map((s, i) => ({
    key: s.key,
    title: s.title,
    detail: t(s.at),
    state: s.at !== null ? "done" : i === current && o.isActive ? "current" : "todo",
  }));
}

export function FarmOrderView({ order: o, actions, now }: { order: FarmOrder; actions: FarmOrderActions; now: number }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const [sheet, setSheet] = useState<"decline" | "code" | null>(null);
  const [busy, setBusy] = useState(false);
  const step = stepFor(o);
  const riderPhone = phoneContact(o.rider?.phone);
  const buyerPhone = phoneContact(o.consumer.phone);
  const ended = ENDED.includes(o.status);
  const b = farmBadge(o);
  const pct = o.money.productKobo > 0 ? Math.round((o.money.feeKobo / o.money.productKobo) * 1000) / 10 : 0;
  // Held payments: where the farm's share is (orders paid before 12 Dec 2026
  // were sent to the farm by Paystack the moment the shopper paid)
  const PAYOUT: Record<string, { label: string; tone: "neutral" | "success" | "pending" | "error" }> = {
    awaiting_delivery: { label: "Held by Farmkeke", tone: "pending" },
    awaiting_confirmation: { label: "Waiting for the buyer to confirm", tone: "pending" },
    ready: { label: "Ready to pay you", tone: "success" },
    problem: { label: "On hold: problem reported", tone: "error" },
    on_hold: { label: "On hold", tone: "error" },
    sending: { label: "On its way to your bank", tone: "success" },
    paid: { label: "Paid to your bank", tone: "success" },
    payout_failed: { label: "Payout failed", tone: "error" },
    nothing_due: { label: "Nothing due", tone: "neutral" },
    in_payout: { label: "On its way to your bank", tone: "success" },
  };
  const moneyState =
    o.escrow === "refunded" || ended
      ? { label: o.escrow === "none" ? "Not charged" : "Refunded to buyer", tone: "neutral" as const }
      : o.paymentPending
        ? { label: "Not paid yet", tone: "neutral" as const }
        : o.payout
          ? (PAYOUT[o.payout.stage] ?? { label: "Held by Farmkeke", tone: "pending" as const })
          : { label: "Sent to your bank", tone: "success" as const };
  const recovered = o.money.recoveredKobo;

  const run = async (s: Step) => {
    if (!s.run) return;
    setBusy(true);
    try {
      await (actions[s.run] as () => Promise<unknown>)();
      if (s.done) showToast({ message: s.done });
    } catch (e) {
      const c = errorCode(e);
      const message = c === "EXPIRED" ? "The time to reply has passed." : c === "WRONG_STATUS" ? "This order has already moved on." : c === "FARM_SUSPENDED" ? "Selling is paused on your farm." : errorMessage(e);
      showToast({ message, tone: "error" });
    } finally {
      setBusy(false);
    }
  };
  const finish = (message: string) => {
    setSheet(null);
    showToast({ message });
  };

  // 072 accepting, 116 the buyer collecting at the farm, 117 a rider collecting
  const art: ArtworkId = o.next === "accept" ? "072" : o.fulfilment === "pickup" && o.pickupPoint === null ? "116" : "117";
  const eyebrow =
    o.next === "accept"
      ? `New${o.respondBy ? `   /   ${leftLabel(o.respondBy - now)}` : ""}`
      : o.next === "confirm_collection"
        ? "Ready for buyer"
        : o.next === "rider_collecting"
          ? "Rider collecting"
          : b.label;
  const ticketAction =
    step && o.next === "accept"
      ? { label: "Accept order", onPress: () => void run(step), loading: busy }
      : step?.sheet === "code"
        ? { label: "Enter pickup code", onPress: () => setSheet("code") }
        : undefined;
  const historyStages: Stage[] = history(o).map((h) => ({ title: h.title, note: typeof h.detail === "string" ? h.detail : undefined, state: h.state }));

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: c.canvas }}>
      <Reveal index={0}>
      <TopBar brand onBack={() => (router.canGoBack() ? router.back() : router.replace("/sales"))} right={<Link label="Chat" onPress={() => router.push({ pathname: "/farm-order/[id]/chat", params: { id: o._id } })} />} />
      </Reveal>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 + insets.bottom }} showsVerticalScrollIndicator={false}>
        <Stagger from={1}>
        <PageHead title={o.number} detail={`Placed ${dayTime(o.placedAt)}`} />

        <View style={{ marginTop: 25, marginHorizontal: 20, gap: 14 }}>
          {step ? (
            <OrderTicket art={art} eyebrow={eyebrow.toUpperCase()} title={o.next === "rider_collecting" ? "Prepare for collection" : step.title} detail={step.note} action={ticketAction} />
          ) : null}
          {o.next === "accept" ? (
            <Link label="Decline this order" color="danger" onPress={() => setSheet("decline")} style={{ alignSelf: "center" }} />
          ) : null}
          {o.next === "waiting_for_payment" ? (
            <Guidance icon={DClock} tone="warning">
              Waiting for payment. The buyer has 12 hours to pay their bill.
            </Guidance>
          ) : null}
          {o.disputeId ? (
            <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: "/farm-dispute/[id]", params: { id: o.disputeId! } })}>
              <Guidance icon={DHelp} tone="warning">
                Problem reported. Reply with your side; Farmkeke decides. Tap to view.
              </Guidance>
            </Pressable>
          ) : null}
          {ended ? (
            <Guidance icon={DInfo}>
              {`${o.status === "declined" ? "You declined this order" : o.status === "expired" ? "No reply in time" : "Order cancelled"}. ${
                o.status === "declined"
                  ? [DECLINE_REASONS.find((r) => r.value === o.declineReason)?.label, o.declineNote].filter(Boolean).join(" · ")
                  : o.escrow === "none"
                    ? "The buyer wasn't charged."
                    : "The buyer is refunded in full."
              }`}
            </Guidance>
          ) : null}
        </View>

        {ended ? null : (
          <View style={{ marginTop: 26, marginHorizontal: 20 }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <T size={20} weight={700} lh={26} ls={-3} style={{ flex: 1 }}>
                You earn
              </T>
              <T size={14} weight={600} lh={19} color="accent">
                {formatNaira(o.money.netKobo)}
              </T>
            </View>
            <Receipt
              dense
              rows={[
                { label: "Products", value: formatNaira(o.money.productKobo) },
                { label: `Farmkeke fee${pct ? ` (${pct}%)` : ""}`, value: `−${formatNaira(o.money.feeKobo)}` },
                ...(recovered > 0 ? [{ label: "Refund paid back", value: `−${formatNaira(recovered)}` }] : []),
                ...(recovered < 0 ? [{ label: "Credit from Farmkeke", value: `+${formatNaira(-recovered)}` }] : []),
              ]}
              style={{ marginTop: 16 }}
            />
            <T size={13} lh={18} color={moneyState.tone === "error" ? "danger" : "secondary"} style={{ marginTop: 8, marginHorizontal: 4 }}>
              {o.paymentPending || (o.payout && o.payout.stage !== "paid" && o.payout.stage !== "sending")
                ? `${moneyState.label}. Farmkeke holds this once the buyer pays, and sends it to your bank once they confirm the order arrived well.`
                : moneyState.label}
            </T>
          </View>
        )}

        <View style={{ marginTop: 22, marginHorizontal: 20 }}>
          <SectionHead title={`${o.items.length} ${o.items.length === 1 ? "item" : "items"}`} link="Packing slip" onLink={() => router.push({ pathname: "/farm-order/[id]/slip", params: { id: o._id } })} />
          <View style={{ marginTop: 12 }}>
            {o.items.map((it, i) => (
              <ItemLine key={it.index} name={it.name} detail={`${it.quantity} ${it.unitLabel}`} price={formatNaira(it.lineTotalKobo)} imageUrl={it.imageUrl} last={i === o.items.length - 1} />
            ))}
          </View>
        </View>

        <View style={{ marginTop: 22, marginHorizontal: 20 }}>
          <T size={20} weight={700} lh={26} ls={-3}>
            {o.fulfilment === "pickup" ? "Buyer collects" : "Delivery"}
          </T>
          <Receipt
            dense
            rows={[
              { label: "Buyer", value: o.consumer.firstName || "Buyer" },
              { label: "Phone", value: buyerPhone?.display ?? "Unavailable" },
              o.fulfilment === "delivery"
                ? { label: "Area", value: o.address ? `${o.address.areaName}, ${o.address.lga}` : "–" }
                : { label: "Where", value: o.pickupPoint?.name ?? "At your farm" },
              o.fulfilment === "pickup"
                ? { label: "Collect by", value: o.collectBy ? dayTime(o.collectBy) : "3 days after they pay" }
                : { label: "Payment", value: o.escrow === "refunded" ? "Refunded" : o.paid ? "Paid" : o.isActive ? "Pending" : "Not charged" },
            ]}
            style={{ marginTop: 16 }}
          />
          {o.rider ? (
            <NavRow
              icon={DTruck}
              title={o.rider.name}
              subtitle={riderPhone ? `Rider · ${riderPhone.display}` : "Rider · Phone unavailable"}
              right={riderPhone ? <Link label="Call" onPress={riderPhone.call} /> : undefined}
              last
            />
          ) : null}
          {o.isActive ? (
            <View style={{ flexDirection: "row", gap: 10, marginTop: 14 }}>
              {buyerPhone ? (
                <Action label="Call buyer" variant="soft" height={48} leadingIcon={DPhone} onPress={buyerPhone.call} style={{ flex: 1, alignSelf: "auto", paddingHorizontal: 12 }} />
              ) : null}
              <Action label="Message" variant="soft" height={48} leadingIcon={DChat} onPress={() => router.push({ pathname: "/farm-order/[id]/chat", params: { id: o._id } })} style={{ flex: 1, alignSelf: "auto", paddingHorizontal: 12 }} />
            </View>
          ) : null}
        </View>

        <View style={{ marginTop: 24, marginHorizontal: 20 }}>
          <T size={20} weight={700} lh={26} ls={-3}>
            History
          </T>
          <Stages stages={historyStages} style={{ marginTop: 16, marginLeft: 3 }} />
          <NavRow icon={DSupport} title="Contact support" onPress={() => router.push({ pathname: "/support", params: { side: "farm" } })} last />
        </View>
        </Stagger>
      </ScrollView>

      <DeclineSheet
        visible={sheet === "decline"}
        onClose={() => setSheet(null)}
        paid={o.paid}
        onDecline={async (reason, note) => {
          await actions.decline(reason, note);
          finish("Order declined");
        }}
      />
      <CodeSheet
        visible={sheet === "code"}
        onClose={() => setSheet(null)}
        onConfirm={async (code) => {
          await actions.collect(code);
          finish("Collected. The buyer can now confirm");
        }}
      />
    </SafeAreaView>
  );
}

/** "2H 14M LEFT" for the ticket's eyebrow. */
function leftLabel(ms: number) {
  if (ms <= 0) return "Time's up";
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return h > 0 ? `${h}h ${m}m left` : `${m}m left`;
}
