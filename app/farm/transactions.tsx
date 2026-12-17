// F-61 Activity: every money movement on the farm's orders, newest first.
// With none yet, the 094 state.
import { api } from "@convex/_generated/api";
import { Reveal, RevealCell } from "@/components/motion/reveal";
import { usePaginatedQuery } from "convex/react";
import { router } from "expo-router";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PageHead, Spinner, TopBar } from "@/components/design/primitives";
import { StateScreen } from "@/components/design/StateScreen";
import { DOrders } from "@/components/icons/design";
import { TxRow } from "@/features/farm/money";
import { useTheme } from "@/theme/theme";

export default function Transactions() {
  const { c } = useTheme();
  const { results, status, loadMore } = usePaginatedQuery(api.earnings.transactions, {}, { initialNumItems: 40 });
  const back = () => (router.canGoBack() ? router.back() : router.replace("/farm"));
  if (status !== "LoadingFirstPage" && results.length === 0) {
    return (
      <StateScreen
        art="094"
        icon={DOrders}
        eyebrow="Account activity"
        title="No transactions yet"
        message="Your payments, platform fees and refunds will appear here when money moves."
        onBack={back}
        action={{ label: "Back to farm", onPress: () => router.navigate("/farm") }}
      />
    );
  }
  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: c.canvas }}>
      <Reveal index={0}>
      <TopBar brand onBack={back} />
      </Reveal>
      <FlatList
        CellRendererComponent={RevealCell}
        data={status === "LoadingFirstPage" ? [] : results}
        keyExtractor={(t) => t._id}
        ListHeaderComponent={<Reveal index={1}><PageHead title="Activity" detail="Every payment, fee and refund on your orders." style={{ marginHorizontal: 0, marginBottom: 14 }} /></Reveal>}
        ListEmptyComponent={<Spinner style={{ marginTop: 40 }} />}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        onEndReached={() => status === "CanLoadMore" && loadMore(40)}
        renderItem={({ item, index }) => <TxRow t={item} last={index === results.length - 1} />}
      />
    </SafeAreaView>
  );
}
