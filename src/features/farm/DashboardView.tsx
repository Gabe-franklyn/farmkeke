// F-10 Dashboard (067): the greeting and the farm with the bell, the order
// queue on the illustrated card, quick tiles (add a listing, messages,
// rating), orders waiting for a reply with their countdown, stock running
// low, and what Farmkeke holds for the farm's paid orders (expected payouts,
// a reference rather than a wallet; held payments, 12 Dec 2026). Since 22
// Nov 2026 the farm only accepts or declines, so there's no "To prepare" list.
import { api } from "@convex/_generated/api";
import { Stagger } from "@/components/motion/reveal";
import type { FunctionReturnType } from "convex/server";
import { router } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArtworkCard } from "@/components/design/Artwork";
import { Eyebrow, Guidance, NavRow, SectionHead, Spinner, T } from "@/components/design/primitives";
import { DArrow, DBell, DChat, DInfo, DLeaf, DOrders, DPlus, DStar } from "@/components/icons/design";
import { SetupCard, setupDone } from "@/features/farmer/SetupCard";
import { formatNaira } from "@/lib/money";
import { statusCard, useTheme } from "@/theme/theme";
import { EmptyCard, FarmOrderRow, Tile } from "./ui";

type Dash = NonNullable<FunctionReturnType<typeof api.orders.farmer.dashboard>>;
type Checklist = { profile: boolean; collection: boolean; firstListing: boolean };

export type DashboardProps = {
  greeting: string;
  farmName: string | undefined;
  checklist: Checklist | undefined;
  holidayMode: boolean;
  dash: Dash | null | undefined;
  rating: { average: number | null; count: number } | null | undefined;
  unreadAlerts: number;
  unreadChats: number;
  lowStock: { key: string; listingId: string; name: string; note: string }[];
  now: number;
};

const openOrder = (id: string) => router.push({ pathname: "/farm-order/[id]", params: { id } });

export function DashboardView(p: DashboardProps) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const d = p.dash;
  const n = d?.counts.new ?? 0;
  return (
    <View style={{ flex: 1, backgroundColor: c.canvas }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <Stagger from={1}>
        <View style={{ flexDirection: "row", alignItems: "flex-start", marginTop: 14, marginHorizontal: 20 }}>
          <View style={{ flex: 1 }}>
            <Eyebrow>{p.greeting}</Eyebrow>
            <T size={27} weight={700} lh={30} ls={-3} accessibilityRole="header" numberOfLines={1} style={{ marginTop: 10 }}>
              {p.farmName ?? "Your farm"}
            </T>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={p.unreadAlerts > 0 ? `Notifications, ${p.unreadAlerts} unread` : "Notifications"}
            hitSlop={4}
            onPress={() => router.push({ pathname: "/notifications", params: { side: "farm" } })}
            style={({ pressed }) => ({ width: 45, height: 45, borderRadius: 23, marginTop: 1, backgroundColor: c.soft, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.7 : 1 })}
          >
            <DBell size={21} color={c.text} />
            {p.unreadAlerts > 0 ? (
              <View pointerEvents="none" style={{ position: "absolute", top: -4, right: -4, minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5, backgroundColor: "#A9D654", alignItems: "center", justifyContent: "center" }}>
                <T size={11} weight={700} lh={15} color="#1E3B16" maxFontSizeMultiplier={1}>
                  {p.unreadAlerts >= 99 ? "99+" : String(p.unreadAlerts)}
                </T>
              </View>
            ) : null}
          </Pressable>
        </View>

        <Pressable accessibilityRole="button" accessibilityLabel={`${n} new orders. View orders`} onPress={() => router.navigate("/sales")} style={({ pressed }) => ({ marginTop: 28, marginHorizontal: 20, opacity: pressed ? 0.9 : 1 })}>
        <ArtworkCard id="067">
          <View style={{ paddingTop: 20, paddingHorizontal: 18, paddingBottom: 22, minHeight: 170 }}>
            <T size={10} weight={700} lh={13} ls={12} color={statusCard.accent} style={{ textTransform: "uppercase" }}>
              Order queue
            </T>
            <T size={27} weight={700} lh={30} ls={-3} color="#FFFFFF" style={{ marginTop: 13 }}>
              {d === undefined ? " " : n === 1 ? "1 new order" : `${n} new orders`}
            </T>
            <T size={14} weight={500} lh={19} color="#FFFFFF" style={{ marginTop: 12 }}>
              {`${d?.counts.accepted ?? 0} accepted   ·   ${d?.counts.disputed ?? 0} ${d?.counts.disputed === 1 ? "problem" : "problems"}`}
            </T>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 7, marginTop: 20 }}>
              <T size={14} weight={600} lh={19} color={statusCard.accent}>
                View orders
              </T>
              <DArrow size={19} color={statusCard.accent} />
            </View>
          </View>
        </ArtworkCard>
        </Pressable>

        <View style={{ flexDirection: "row", gap: 9, marginTop: 18, marginHorizontal: 20 }}>
          <Tile icon={DPlus} label="Add listing" value="" onPress={() => router.push("/listing/new")} />
          <Tile icon={DChat} label="Messages" value={p.unreadChats > 0 ? String(p.unreadChats) : ""} onPress={() => router.push("/farm-messages")} />
          <Tile icon={DStar} label={p.rating?.average != null ? "Rating" : "Reviews"} value={p.rating?.average != null ? p.rating.average.toFixed(1) : ""} onPress={() => router.push("/farm/reviews")} />
        </View>

        <View style={{ marginTop: 22, marginHorizontal: 20, gap: 14 }}>
          {p.checklist && setupDone(p.checklist) < 3 ? <SetupCard checklist={p.checklist} /> : null}
          {p.holidayMode ? <Guidance icon={DInfo} tone="warning">Holiday mode is on. Your listings are hidden.</Guidance> : null}
        </View>

        <View style={{ marginTop: 8, marginHorizontal: 20 }}>
          <SectionHead title="Needs your reply" link={d ? (n === 1 ? "1 order" : `${n} orders`) : undefined} onLink={() => router.navigate("/sales")} />
          {d === undefined ? (
            <Spinner style={{ marginTop: 20 }} />
          ) : d && d.newOrders.length > 0 ? (
            <View style={{ marginTop: 6 }}>
              {d.newOrders.map((o) => (
                <FarmOrderRow key={o._id} o={o} now={p.now} showCountdown onPress={() => openOrder(o._id)} />
              ))}
            </View>
          ) : (
            <View style={{ marginTop: 12 }}>
              <EmptyCard icon={DOrders} title="You're all caught up" note="New orders appear here. You have 24 hours to reply." />
            </View>
          )}
        </View>

        {p.lowStock.length > 0 ? (
          <View style={{ marginTop: 14, marginHorizontal: 20 }}>
            <SectionHead title="Running low" link={p.lowStock.length === 1 ? "1 listing" : `${p.lowStock.length} listings`} onLink={() => router.navigate("/listings")} />
            <View style={{ marginTop: 6 }}>
              {p.lowStock.slice(0, 4).map((l, i, all) => (
                <NavRow
                  key={l.key}
                  icon={DLeaf}
                  title={l.name}
                  right={
                    <T size={15} weight={700} lh={20}>
                      {l.note}
                    </T>
                  }
                  onPress={() => router.navigate("/listings")}
                  last={i === all.length - 1}
                />
              ))}
            </View>
          </View>
        ) : null}

        <View style={{ marginTop: 18, marginHorizontal: 20 }}>
          <SectionHead title="Expected from Farmkeke" link="Earnings" onLink={() => router.navigate("/earnings")} />
          <View style={{ marginTop: 16, borderRadius: 22, backgroundColor: c.selection, paddingTop: 12, paddingHorizontal: 15, paddingBottom: 18 }}>
            <T size={33} weight={700} lh={36} ls={-3} numberOfLines={1} adjustsFontSizeToFit>
              {d === undefined ? " " : formatNaira(d?.expectedKobo ?? 0)}
            </T>
            <T size={15} weight={600} lh={20} style={{ marginTop: 10 }}>
              {d && d.owedKobo > 0 ? `${formatNaira(d.owedKobo)} owed for refunds` : `${formatNaira(d?.paid30dKobo ?? 0)} paid in the past 30 days`}
            </T>
            <T size={14} lh={19} color="secondary" style={{ marginTop: 8 }}>
              {d && d.owedKobo > 0 ? "It comes off your next payout." : "Paid orders settle after confirmation."}
            </T>
          </View>
        </View>
        </Stagger>
      </ScrollView>
    </View>
  );
}
