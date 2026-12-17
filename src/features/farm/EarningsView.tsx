// F-60 Earnings. Held payments (12 Dec 2026): Farmkeke holds the farm's share
// of each paid order until it's confirmed (by the shopper, the pickup code, or
// Farmkeke staff by phone), then pays the farm's confirmed orders to its bank
// in one transfer. This shows what the farm can expect (a reference, not a
// wallet), what's been paid, recent payouts, refunds it owes (taken off its
// next payout), and recent activity. When it can't load: the 070 state.
import { api } from "@convex/_generated/api";
import { Stagger } from "@/components/motion/reveal";
import type { FunctionReturnType } from "convex/server";
import { router } from "expo-router";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Action, Guidance, Link, NavRow, Spinner, T, TabHeader } from "@/components/design/primitives";
import { StateScreen } from "@/components/design/StateScreen";
import { DArrow, DCard, DCheck, DClock, DHelp, DInfo, DOrders } from "@/components/icons/design";
import { dayMonth } from "@/features/orders/format";
import { formatNaira } from "@/lib/money";
import { useTheme } from "@/theme/theme";
import { TxRow, type Tx } from "./money";
import { EmptyCard, Hero, LinkRow, RoundButton, Section } from "./ui";

type Summary = NonNullable<FunctionReturnType<typeof api.earnings.summary>>;

export type EarningsProps = { summary: Summary | null | undefined; recent: Tx[] | undefined };

export function EarningsView({ summary: s, recent }: EarningsProps) {
  const { c } = useTheme();
  const help = <RoundButton icon={DHelp} label="How earnings work" onPress={() => router.push("/farm-settings/help")} />;
  // 070: the summary couldn't be loaded for this farm
  if (s === null) {
    return (
      <StateScreen
        art="070"
        icon={DInfo}
        tone="warm"
        eyebrow="Earnings"
        title="Earnings unavailable"
        message="We couldn't load your earnings. Try again or contact support if the problem continues."
        edges={["top"]}
        footer={
          <View style={{ gap: 14 }}>
            <Action label="Try again" icon={DArrow} onPress={() => router.replace("/earnings")} />
            <Link label="Go to dashboard" onPress={() => router.navigate("/dashboard")} style={{ alignSelf: "center", marginTop: 6 }} />
            <Link label="Contact support" onPress={() => router.push("/farm-settings/support")} style={{ alignSelf: "center", marginTop: 6 }} />
          </View>
        }
      />
    );
  }
  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: c.canvas }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <Stagger from={1}>
        <TabHeader title="Earnings" right={help} style={{ marginTop: 3 }} titleGap={18} />
        <View style={{ paddingHorizontal: 20, paddingTop: 24, gap: 22 }}>
          {s === undefined ? (
            <Spinner style={{ marginTop: 30 }} />
          ) : (
            <Hero
              label="Expected from Farmkeke"
              value={formatNaira(s.expected.totalKobo)}
              sub={
                s.expected.orders > 0
                  ? `For ${s.expected.orders} paid ${s.expected.orders === 1 ? "order" : "orders"}. Paid to your bank once each is confirmed.`
                  : "Shoppers' payments for your orders show here until Farmkeke pays you."
              }
              stats={[
                { label: "Ready to pay", value: formatNaira(s.expected.readyKobo) },
                { label: "Waiting", value: formatNaira(s.expected.waitingKobo + s.expected.problemKobo) },
                { label: "Paid to you", value: formatNaira(s.earnedKobo) },
              ]}
            />
          )}

          {s ? (
            <Guidance icon={DClock}>
              This is what Farmkeke holds for your orders, not a balance to withdraw. Each order is ready once the shopper confirms it arrived well (or scans their code at your farm). Farmkeke then sends your ready orders to your bank together.
            </Guidance>
          ) : null}

          {s && s.expected.problemKobo > 0 ? <Guidance icon={DInfo} tone="warning">{`${formatNaira(s.expected.problemKobo)} waits while a shopper's problem is looked into.`}</Guidance> : null}

          {s && s.payouts.length > 0 ? (
            <Section title="Payouts">
              <View>
                {s.payouts.map((p, i) => (
                  <NavRow
                    key={p._id}
                    icon={DCard}
                   
                    title={p.status === "sent" ? "Paid to your bank" : p.status === "failed" ? "Payout failed" : "On its way to your bank"}
                    subtitle={`${p.orders} ${p.orders === 1 ? "order" : "orders"} · ${dayMonth(p.sentAt ?? p.createdAt)}${p.feeKobo > 0 ? ` · ${formatNaira(p.feeKobo)} transfer fee` : ""}${p.debtKobo > 0 ? ` · ${formatNaira(p.debtKobo)} for refunds` : ""}${p.status === "failed" ? ". Check your bank account. Farmkeke will send it again." : ""}`}
                    right={
                      <T size={15} weight={700} lh={20} color={p.status === "failed" ? "danger" : "accent"}>
                        {formatNaira(p.amountKobo)}
                      </T>
                    }
                    last={i === s.payouts.length - 1}
                  />
                ))}
              </View>
            </Section>
          ) : null}

          {s && s.owedKobo > 0 ? (
            <Guidance icon={DInfo} tone="warning">
              {`You owe ${formatNaira(s.owedKobo)} for refunds. Farmkeke refunded shoppers for problems with orders you'd already been paid for. It comes off your next payout. Nothing else to do.`}
            </Guidance>
          ) : s && s.creditKobo > 0 ? (
            <Guidance icon={DCheck} tone="selection">{`Farmkeke owes you ${formatNaira(s.creditKobo)}. It's added to your next payout.`}</Guidance>
          ) : null}

          {s ? (
            <View>
              <LinkRow icon={DCard} label="Bank account" value={`${s.payoutAccount.bankName} ••${s.payoutAccount.accountLast4}`} onPress={() => router.push("/farm/payout-account")} />
              <LinkRow icon={DOrders} label="All activity" onPress={() => router.push("/farm/transactions")} last />
            </View>
          ) : null}

          <Section title="Activity" action={recent && recent.length > 0 ? "See all" : undefined} onAction={() => router.push("/farm/transactions")}>
            {recent === undefined ? (
              <Spinner style={{ marginTop: 20 }} />
            ) : recent.length === 0 ? (
              <EmptyCard icon={DCard} title="No payments yet" note="When Farmkeke pays you for your confirmed orders, it shows here." />
            ) : (
              <View>
                {recent.map((t, i) => (
                  <TxRow key={t._id} t={t} last={i === recent.length - 1} />
                ))}
              </View>
            )}
          </Section>

          {s ? (
            <T size={13} lh={18} color="secondary" align="center">
              {`Farmkeke's fee is ${s.commissionBps / 100}% of products. Delivery isn't counted. Each payout to your bank has Paystack's transfer fee taken off (₦10 to ₦50). Your bank usually gets it within minutes.`}
            </T>
          ) : null}
        </View>
        </Stagger>
      </ScrollView>
    </SafeAreaView>
  );
}
