// M-75 Messages (040) and F-83 for the farm (076): every order chat, latest
// first, under the page title and a search pill. The shopper's list sits
// under a FARMERS eyebrow with rows split by inset rules; the farm's has All
// messages / Unread tabs. Chats with unread messages sit on the selection
// tint. Tapping one opens the order's chat.
import { api } from "@convex/_generated/api";
import { Reveal, RevealCell } from "@/components/motion/reveal";
import { usePaginatedQuery } from "convex/react";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Platform, Pressable, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Eyebrow, PageHead, Spinner, T, TopBar, ts, UnderlineTabs } from "@/components/design/primitives";
import { DClose, DFilter, DSearch } from "@/components/icons/design";
import { Messages as MessagesIcon } from "@/components/icons";
import { EmptyState } from "@/components/ui";
import { dayMonth, hm, lagosDay } from "@/features/orders/format";
import { useTheme } from "@/theme/theme";

export function MessagesScreen({ side }: { side: "shop" | "farm" }) {
  const { c } = useTheme();
  const shop = usePaginatedQuery(api.chat.listMine, side === "shop" ? {} : "skip", { initialNumItems: 30 });
  const farm = usePaginatedQuery(api.chat.listForFarm, side === "farm" ? {} : "skip", { initialNumItems: 30 });
  const { results, status, loadMore } = side === "farm" ? farm : shop;
  const [text, setText] = useState("");
  const [tab, setTab] = useState<"all" | "unread">("all");
  const unread = results.filter((r) => r.unread > 0).length;
  const shown = useMemo(() => {
    const words = text.trim().toLowerCase();
    return results.filter(
      (r) => (tab === "all" || r.unread > 0) && (words === "" || [r.name, r.number, r.preview ?? ""].some((s) => s.toLowerCase().includes(words))),
    );
  }, [results, text, tab]);

  const subtitle =
    side === "farm"
      ? unread > 0
        ? `${unread} unread ${unread === 1 ? "conversation" : "conversations"} with buyers`
        : "Buyers' questions about their orders"
      : "Your conversations with farmers";

  const header = (
    <View>
      <PageHead title="Messages" detail={subtitle} />
      <View style={{ marginTop: 25, marginHorizontal: 20, height: 54, borderRadius: 27, backgroundColor: c.soft, flexDirection: "row", alignItems: "center", paddingLeft: 17, paddingRight: 19 }}>
        <DSearch size={20} color={c.secondary} />
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Search conversations"
          placeholderTextColor={c.secondary}
          selectionColor={c.accent}
          accessibilityLabel="Search conversations"
          returnKeyType="search"
          style={[ts(15, 500, 20), { flex: 1, minWidth: 0, marginLeft: 13, color: c.text, paddingVertical: 0 }, Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null]}
        />
        {text ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={8} onPress={() => setText("")}>
            <DClose size={20} color={c.secondary} />
          </Pressable>
        ) : (
          <DFilter size={20} color={c.secondary} />
        )}
      </View>
      {side === "farm" ? (
        <UnderlineTabs
          tabs={[
            { key: "all", label: "All messages" },
            { key: "unread", label: unread > 0 ? `Unread  ${unread}` : "Unread" },
          ]}
          value={tab}
          onChange={setTab}
          style={{ marginTop: 14, marginHorizontal: 20, marginBottom: 12 }}
        />
      ) : results.length > 0 ? (
        <Eyebrow style={{ marginTop: 18, marginLeft: 21, marginBottom: 2 }}>Farmers</Eyebrow>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: c.canvas }}>
      <Reveal index={0}>
      <TopBar brand onBack={() => (router.canGoBack() ? router.back() : router.replace(side === "farm" ? "/dashboard" : "/home"))} />
      </Reveal>
      <FlatList
        CellRendererComponent={RevealCell}
        data={status === "LoadingFirstPage" ? [] : shown}
        keyExtractor={(r) => r.conversationId}
        ListHeaderComponent={<Reveal index={1}>{header}</Reveal>}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingBottom: 40, flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        onEndReached={() => status === "CanLoadMore" && loadMore(30)}
        ListEmptyComponent={
          status === "LoadingFirstPage" ? (
            <Spinner style={{ marginTop: 40 }} />
          ) : results.length > 0 ? (
            <T size={15} lh={21} color="secondary" align="center" style={{ marginTop: 40, marginHorizontal: 20 }}>
              {tab === "unread" && !text ? "You're all caught up." : "No conversations match your search."}
            </T>
          ) : (
            <View style={emptyWrap}>
              {side === "farm" ? (
                <EmptyState icon={MessagesIcon} title="No messages yet" message="Buyers' questions about their orders show here." />
              ) : (
                <EmptyState
                  icon={MessagesIcon}
                  title="No messages yet"
                  message="Questions about an order? Open the order and tap Message the farmer."
                  actionLabel="See my orders"
                  onAction={() => router.navigate("/orders")}
                />
              )}
            </View>
          )
        }
        renderItem={({ item: r, index }) => {
          const fresh = r.unread > 0;
          const when = lagosDay(r.lastMessageAt) === lagosDay(Date.now()) ? hm(r.lastMessageAt) : dayMonth(r.lastMessageAt);
          const card = side === "farm" || fresh;
          const last = index === shown.length - 1;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${r.name}, order ${r.number}${fresh ? `, ${r.unread} unread` : ""}`}
              onPress={() => router.push({ pathname: side === "farm" ? "/farm-order/[id]/chat" : "/order/[id]/chat", params: { id: r.orderId } })}
              style={({ pressed }) => [
                { flexDirection: "row", alignItems: "center", marginHorizontal: 20, opacity: pressed ? 0.75 : 1 },
                card ? { minHeight: 70, marginBottom: 10, borderRadius: 16, backgroundColor: fresh ? c.selection : c.soft, paddingRight: 17 } : { minHeight: 89 },
              ]}
            >
              {r.photoUrl ? (
                <Image source={{ uri: r.photoUrl }} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: c.soft }} contentFit="cover" />
              ) : (
                <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: card ? c.canvas : c.soft, alignItems: "center", justifyContent: "center", opacity: card ? 0.9 : 1 }}>
                  <T size={17} weight={600} lh={23} color="accent">
                    {r.name.trim().charAt(0).toUpperCase() || "?"}
                  </T>
                </View>
              )}
              <View style={[{ flex: 1, marginLeft: 13, flexDirection: "row", alignItems: "center", alignSelf: "stretch", paddingVertical: 12 }, !card && !last && { borderBottomWidth: 1, borderBottomColor: c.rule }]}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <T size={16} weight={600} lh={21} numberOfLines={1}>
                    {side === "farm" ? `${r.name}  ·  ${r.number}` : r.name}
                  </T>
                  <T size={13} lh={17} color="secondary" numberOfLines={2} style={{ marginTop: 3 }}>
                    {side === "farm" ? (r.preview ?? "No messages yet") : `${r.number} • ${r.preview ?? "No messages yet"}`}
                  </T>
                </View>
                <T size={13} weight={600} lh={17} color="accent" style={{ marginLeft: 12 }}>
                  {when}
                </T>
              </View>
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

// Clear of the search bar above, centred in the space that is left.
const emptyWrap = { flexGrow: 1, justifyContent: "center", paddingTop: 48, paddingBottom: 72 } as const;
