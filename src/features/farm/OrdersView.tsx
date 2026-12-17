// F-40 Orders: one tab per stage, with counts. New orders show the time left
// to reply; the rest show where they're up to. The farm only accepts or
// declines (22 Nov 2026), so every accepted order sits in one tab. Look: 068.
import { api } from "@convex/_generated/api";
import { Reveal, RevealCell } from "@/components/motion/reveal";
import type { FunctionReturnType } from "convex/server";
import { router } from "expo-router";
import { FlatList, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, Spinner, TabHeader } from "@/components/design/primitives";
import type { IconComponent } from "@/components/icons";
import { DClose, DHelp, DOrders, DStar, DTruck } from "@/components/icons/design";
import { useTheme } from "@/theme/theme";
import { FARM_TABS, farmBadge, type FarmTab } from "./status";
import { EmptyCard, FarmOrderRow, TabStrip } from "./ui";

type Row = FunctionReturnType<typeof api.orders.farmer.list>[number];

const EMPTY: Record<FarmTab, { icon: IconComponent; title: string; note: string }> = {
  new: { icon: DOrders, title: "No new orders", note: "You'll have 24 hours to reply to each one." },
  accepted: { icon: DTruck, title: "No accepted orders", note: "Orders you accept show here. Farmkeke and the buyer take it from there." },
  completed: { icon: DStar, title: "No completed orders", note: "Orders that have closed." },
  disputed: { icon: DHelp, title: "No problems reported", note: "Reports from buyers show here." },
  cancelled: { icon: DClose, title: "Nothing cancelled", note: "Declined and expired orders." },
};

export type OrdersProps = {
  tab: FarmTab;
  onTab: (tab: FarmTab) => void;
  counts: Partial<Record<FarmTab, number>> | undefined;
  orders: Row[] | undefined;
  unreadChats: number;
  now: number;
};

export function OrdersView({ tab, onTab, counts, orders, unreadChats, now }: OrdersProps) {
  const { c } = useTheme();
  const empty = EMPTY[tab];
  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: c.canvas }}>
      <Reveal index={0}>
      <TabHeader
        title="Farm orders"
        right={<Link label={unreadChats > 0 ? `Messages · ${unreadChats}` : "Messages"} onPress={() => router.push("/farm-messages")} />}
      />
      </Reveal>
      <View style={{ marginTop: 22 }}>
        <TabStrip tabs={FARM_TABS} value={tab} onChange={onTab} counts={counts} />
      </View>
      {orders === undefined ? (
        <Spinner style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          CellRendererComponent={RevealCell}
          data={orders}
          keyExtractor={(o) => o._id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={{ marginTop: 10 }}>
              <EmptyCard icon={empty.icon} title={empty.title} note={empty.note} />
            </View>
          }
          renderItem={({ item }) => (
            <FarmOrderRow
              o={item}
              now={now}
              showCountdown={tab === "new"}
              badge={farmBadge(item)}
              onPress={() => router.push({ pathname: "/farm-order/[id]", params: { id: item._id } })}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}
