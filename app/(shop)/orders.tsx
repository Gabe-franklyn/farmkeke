// M-60 Orders (design 017) and M-61 No orders yet (100, and 101 for guests).
// Active orders show as illustrated tickets with their items and total; Past
// as rows. Guests see the orders placed on this phone; Find my order looks up
// one placed elsewhere.
import { api } from "@convex/_generated/api";
import { Reveal, Stagger } from "@/components/motion/reveal";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArtworkCard } from "@/components/design/Artwork";
import { Action, IconWell, Link, RoundButton, Rule, T, TabHeader } from "@/components/design/primitives";
import { IllustratedState } from "@/components/design/StateScreen";
import { DArrow, DHelp, DOrders, DRight, DSearch } from "@/components/icons/design";
import { PressableScale, Skeleton } from "@/components/ui";
import { dayMonth } from "@/features/orders/format";
import { badge } from "@/features/orders/status";
import { formatNaira } from "@/lib/money";
import { statusCard, useTheme } from "@/theme/theme";

type Row = FunctionReturnType<typeof api.orders.consumer.list>[number];

const open = (id: string) => router.push({ pathname: "/order/[id]", params: { id } });

export default function Orders() {
  const { c } = useTheme();
  const orders = useQuery(api.orders.consumer.list, {});
  const viewer = useQuery(api.users.viewer);
  const [tab, setTab] = useState<"active" | "past">("active");
  const unreadChats = useQuery(api.chat.unread, { side: "shop" }) ?? 0;

  const messages = (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={unreadChats > 0 ? `Messages, ${unreadChats} unread` : "Messages"}
      hitSlop={10}
      onPress={() => router.push("/messages")}
      style={styles.messages}
    >
      <T size={15} weight={600} lh={20} color="accent">
        Messages
      </T>
      {unreadChats > 0 ? <View style={[styles.unread, { backgroundColor: c.accent }]} /> : null}
    </Pressable>
  );

  if (orders === undefined) {
    return (
      <SafeAreaView edges={["top"]} style={[styles.screen, { backgroundColor: c.canvas }]}>
        <Reveal index={0}>
        <TabHeader title="Your orders" right={messages} />
        </Reveal>
        <View style={styles.list}>
          <Skeleton height={42} radius={8} style={styles.tabsSkeleton} />
          <Skeleton height={242} radius={25} />
        </View>
      </SafeAreaView>
    );
  }

  const visible = orders.filter((o) => o.status !== "awaiting_payment");
  if (visible.length === 0) {
    const guest = viewer?.isGuest !== false;
    return (
      <SafeAreaView edges={["top"]} style={[styles.screen, { backgroundColor: c.canvas }]}>
        <ScrollView contentContainerStyle={styles.emptyBody} showsVerticalScrollIndicator={false}>
          <Stagger from={1}>
          <TabHeader
            brandWidth={120}
            right={<RoundButton icon={DHelp} size={42} iconSize={21} surface="soft" label="Help" onPress={() => router.push("/help")} />}
            style={styles.emptyHeader}
          />
          <IllustratedState
            art={guest ? "101" : "100"}
            icon={DOrders}
            eyebrow={guest ? "Guest orders" : "Your orders"}
            title="No orders yet"
            message={
              guest
                ? "Shopping as a guest? Find an order with its number and your phone."
                : "Follow your order from farm acceptance to your doorstep."
            }
          />
          <Action label="Start shopping" icon={DArrow} onPress={() => router.navigate("/home")} style={styles.emptyAction} />
          <FindRow />
          <Link label="Messages" onPress={() => router.push("/messages")} align="center" style={styles.emptyMessages} />
          </Stagger>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const active = visible.filter((o) => o.isActive);
  const past = visible.filter((o) => !o.isActive);
  const shown = tab === "active" ? active : past;

  return (
    <SafeAreaView edges={["top"]} style={[styles.screen, { backgroundColor: c.canvas }]}>
      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        <Stagger from={1}>
        <TabHeader title="Your orders" right={messages} style={styles.header} />
        <View accessibilityRole="tablist" style={styles.tabs}>
          {(["active", "past"] as const).map((key) => {
            const on = tab === key;
            const count = key === "active" ? active.length : past.length;
            return (
              <Pressable
                key={key}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${key === "active" ? "Active" : "Past"}, ${count}`}
                onPress={() => setTab(key)}
                style={styles.tab}
              >
                <T size={14} weight={on ? 700 : 500} lh={19} color={on ? "accent" : "secondary"}>
                  {`${key === "active" ? "Active" : "Past"}  ${count}`}
                </T>
                {on && <View style={[styles.tabLine, { backgroundColor: c.accent }]} />}
              </Pressable>
            );
          })}
          <Rule style={styles.tabsRule} />
        </View>

        {shown.length === 0 ? (
          <T size={14} lh={20} color="secondary" align="center" style={styles.none}>
            {tab === "active" ? "Nothing on the way right now. Your earlier orders are under Past." : "No past orders yet."}
          </T>
        ) : tab === "active" ? (
          shown.map((o, i) => <ActiveOrder key={o._id} o={o} first={i === 0} />)
        ) : (
          shown.map((o) => <PastRow key={o._id} o={o} />)
        )}
        <FindRow />
        </Stagger>
      </ScrollView>
    </SafeAreaView>
  );
}

/** An active order: the illustrated ticket, then its items and total. */
function ActiveOrder({ o, first }: { o: Row; first: boolean }) {
  const { c } = useTheme();
  const detail = useQuery(api.orders.consumer.get, { orderId: o._id });
  const b = badge(o.status, o.fulfilment, o.paid);
  const where =
    o.fulfilment === "pickup" ? "Pickup at the farm" : detail?.address?.areaName ? `Delivery to ${detail.address.areaName}` : "Delivery";
  return (
    <View style={first ? styles.firstOrder : styles.order}>
      <ArtworkCard id="017">
        <View style={styles.ticketTop}>
          <T size={10} weight={700} lh={13} ls={12} color={statusCard.accent} style={styles.ticketEyebrow}>
            {`${o.number}   /   ${dayMonth(o.placedAt).toUpperCase()}`}
          </T>
          <T size={27} weight={700} lh={30} ls={-3} color="#FFFFFF" numberOfLines={2} style={styles.ticketTitle} accessibilityRole="header">
            {b.label}
          </T>
        </View>
        <View style={styles.ticketDetails}>
          <T size={14} lh={19} color={statusCard.text} numberOfLines={1}>
            {`${o.farmName}  •  ${where}`}
          </T>
          <PressableScale accessibilityRole="button" accessibilityLabel={`View order ${o.number}`} onPress={() => open(o._id)} style={styles.viewOrder}>
            <T size={15} weight={600} lh={20} color="#1E3B16">
              View order
            </T>
            <View style={styles.viewArrow}>
              <DArrow size={20} color="#1E3B16" />
            </View>
          </PressableScale>
        </View>
      </ArtworkCard>
      {detail?.items.map((item, i) => (
        <View key={item.index} style={[styles.item, i === 0 && styles.firstItem]}>
          {item.imageUrl ? (
            <Image source={{ uri: item.imageUrl }} style={[styles.itemPhoto, { backgroundColor: c.soft }]} contentFit="cover" />
          ) : (
            <View style={[styles.itemPhoto, { backgroundColor: c.soft }]} />
          )}
          <View style={styles.flex}>
            <T size={16} weight={600} lh={21} numberOfLines={1}>
              {item.name}
            </T>
            <T size={14} lh={19} color="secondary" style={styles.itemQty}>
              {`${item.quantity} ${item.unitLabel}`}
            </T>
          </View>
          <T size={15} weight={700} lh={20}>
            {formatNaira(item.lineTotalKobo)}
          </T>
          <Rule style={styles.itemRule} />
        </View>
      ))}
      {detail !== undefined && detail !== null && (
        <View style={[styles.receipt, { backgroundColor: c.soft }]}>
          <T size={14} weight={600} lh={19} style={styles.flex}>
            Items total
          </T>
          <T size={18} weight={700} lh={24}>
            {formatNaira(detail.itemsTotalKobo ?? o.totalKobo)}
          </T>
        </View>
      )}
    </View>
  );
}

function PastRow({ o }: { o: Row }) {
  const { c } = useTheme();
  const b = badge(o.status, o.fulfilment, o.paid);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Order ${o.number} from ${o.farmName}, ${b.label}`}
      onPress={() => open(o._id)}
      style={({ pressed }) => [styles.past, { opacity: pressed ? 0.7 : 1 }]}
    >
      {o.imageUrl ? (
        <Image source={{ uri: o.imageUrl }} style={[styles.itemPhoto, { backgroundColor: c.soft }]} contentFit="cover" />
      ) : (
        <View style={[styles.itemPhoto, { backgroundColor: c.soft }]} />
      )}
      <View style={styles.flex}>
        <T size={16} weight={600} lh={21} numberOfLines={1}>
          {`${o.number} · ${o.farmName}`}
        </T>
        <T size={14} lh={19} color="secondary" numberOfLines={1} style={styles.itemQty}>
          {`${dayMonth(o.placedAt)} · ${formatNaira(o.totalKobo)}`}
        </T>
        <T size={13} weight={600} lh={17} color={b.tone === "success" ? "accent" : b.tone === "error" ? "danger" : "gold"} style={styles.pastStatus}>
          {b.label}
        </T>
      </View>
      <DRight size={20} color={c.secondary} />
      <Rule style={styles.itemRule} />
    </Pressable>
  );
}

function FindRow() {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel="Ordered on another phone? Find order"
      onPress={() => router.push("/find-order")}
      style={({ pressed }) => [styles.find, { opacity: pressed ? 0.7 : 1 }]}
    >
      <IconWell icon={DSearch} size={42} tone="soft" iconSize={20} />
      <View style={styles.flex}>
        <T size={16} weight={600} lh={21}>
          Ordered on another phone?
        </T>
        <T size={13} lh={17} color="secondary" style={styles.findSub}>
          Use your order number and phone
        </T>
      </View>
      <T size={13} weight={600} lh={17} color="accent">
        Find order
      </T>
      <Rule style={styles.findRule} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  header: { marginHorizontal: 0 },
  list: { paddingHorizontal: 20, paddingBottom: 16 },
  messages: { flexDirection: "row", alignItems: "center", gap: 6 },
  unread: { width: 8, height: 8, borderRadius: 4 },
  tabsSkeleton: { marginTop: 26, marginBottom: 12 },
  tabs: { marginTop: 26, height: 42, flexDirection: "row" },
  tab: { flex: 1, alignItems: "center", paddingTop: 7 },
  tabLine: { position: "absolute", left: 6, right: 6, bottom: 1, height: 3, borderRadius: 2 },
  tabsRule: { position: "absolute", left: 0, right: 0, bottom: 1, zIndex: -1 },
  none: { marginTop: 32, marginHorizontal: 12 },
  firstOrder: { marginTop: 12 },
  order: { marginTop: 24 },
  ticketTop: { height: 126, paddingHorizontal: 20 },
  ticketEyebrow: { marginTop: 20 },
  ticketTitle: { marginTop: 17, marginLeft: -1, maxWidth: 300 },
  ticketDetails: { backgroundColor: "#193B2B", paddingTop: 15, paddingHorizontal: 18, paddingBottom: 18 },
  viewOrder: { marginTop: 16, height: 48, borderRadius: 17, backgroundColor: "#A9D654", alignItems: "center", justifyContent: "center" },
  viewArrow: { position: "absolute", right: 20 },
  item: { marginTop: 8, minHeight: 100, flexDirection: "row", alignItems: "center", gap: 16 },
  firstItem: { marginTop: 20 },
  itemPhoto: { width: 86, height: 86, borderRadius: 18 },
  itemQty: { marginTop: 8 },
  itemRule: { position: "absolute", left: 102, right: 0, bottom: 0 },
  receipt: { marginTop: 8, height: 60, borderRadius: 17, flexDirection: "row", alignItems: "center", paddingLeft: 16, paddingRight: 17 },
  past: { minHeight: 108, flexDirection: "row", alignItems: "center", gap: 16, paddingVertical: 4 },
  pastStatus: { marginTop: 4 },
  find: { marginTop: 14, minHeight: 70, flexDirection: "row", alignItems: "center", gap: 13 },
  findSub: { marginTop: 3 },
  findRule: { position: "absolute", left: 55, right: 0, bottom: 0 },
  emptyBody: { paddingHorizontal: 20, paddingBottom: 16 },
  emptyHeader: { marginHorizontal: 0, marginTop: 4 },
  emptyAction: { marginTop: 37 },
  emptyMessages: { marginTop: 18 },
});
