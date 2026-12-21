// M-87 Notifications (041; F-11 for farmers, ?side=farm): newest first under
// day eyebrows, with All updates / Orders / Payments tabs; unread marked with
// a dot. Opening the inbox clears that side's unread count. Messages staff
// send from Admin → Messages (kinds "broadcast" and "offer") get a megaphone,
// a "From Farmkeke" or "Offer" label, and their full text.
import { api } from "@convex/_generated/api";
import { Reveal, RevealCell } from "@/components/motion/reveal";
import type { Id } from "@convex/_generated/dataModel";
import { useConvexAuth, useMutation, usePaginatedQuery } from "convex/react";
import { router, useFocusEffect, useLocalSearchParams, type Href } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Eyebrow, Link, PageHead, Spinner, T, TopBar, UnderlineTabs } from "@/components/design/primitives";
import { Bell, Megaphone, type IconComponent } from "@/components/icons";
import { DBell, DCard, DChat, DFilter, DHelp, DOrders, DPin, DRight, DStar, DTruck } from "@/components/icons/design";
import { EmptyState } from "@/components/ui";
import { dayLabel, lagosDay } from "@/features/orders/format";
import { showToast } from "@/store/toast";
import { useTheme } from "@/theme/theme";

const PAGE = 20;

type Tab = "all" | "orders" | "payments";
const PAYMENT = /pay|bill|refund|payout|transfer|money|earning/;

function tabOf(n: { kind: string; orderId: string | null; title: string }): Exclude<Tab, "all"> | null {
  const k = `${n.kind} ${n.title}`.toLowerCase();
  if (PAYMENT.test(k)) return "payments";
  if (n.orderId || /order|pickup|collect|deliver|ready|accept|rider|dispute|report|code/.test(k)) return "orders";
  return null;
}

/** The icon for a notification, from what it's about. */
function iconFor(n: { kind: string; title: string }, fromFarmkeke: boolean): IconComponent {
  const k = `${n.kind} ${n.title}`.toLowerCase();
  if (fromFarmkeke) return Megaphone;
  if (/dispute|report|problem|support|help/.test(k)) return DHelp;
  if (/pickup|collect|ready/.test(k)) return DPin;
  if (PAYMENT.test(k)) return DCard;
  if (/chat|message/.test(k)) return DChat;
  if (/review|rating/.test(k)) return DStar;
  if (/deliver|rider|way/.test(k)) return DTruck;
  if (/order|accept/.test(k)) return DOrders;
  return DBell;
}

export default function Notifications() {
  const { c } = useTheme();
  const params = useLocalSearchParams<{ side?: string }>();
  const side = params.side === "farm" ? "farm" : "shop";
  const { results, status, loadMore } = usePaginatedQuery(api.notifications.list, { side }, { initialNumItems: PAGE });
  const markRead = useMutation(api.notifications.markRead);
  const { isAuthenticated } = useConvexAuth();
  const markAllRead = useMutation(api.notifications.markAllRead);
  const clearUnread = useMemo(() => markAllRead.withOptimisticUpdate((store, args) => {
    store.setQuery(api.notifications.unreadCount, { side: args.side }, 0);
  }), [markAllRead]);
  // Run once per visit, independent of pagination and the selected filter.
  // Leave new arrivals unread until tapped or the next visit.
  const markInboxRead = useCallback(() => {
    if (!isAuthenticated) return;
    void clearUnread({ side }).catch(() => showToast({ message: "Couldn't mark notifications as read. Try again.", tone: "error" }));
  }, [isAuthenticated, clearUnread, side]);
  useFocusEffect(markInboxRead);
  const anyUnread = results.some((n) => !n.read);
  const [tab, setTab] = useState<Tab>("all");
  const shown = tab === "all" ? results : results.filter((n) => tabOf(n) === tab);

  const open = (n: { _id: Id<"notifications">; href: string; read: boolean }) => {
    if (!n.read) void markRead({ notificationId: n._id });
    // A message that opens itself is already here, in full
    if (n.href && !n.href.startsWith("/notifications")) router.push(n.href as Href);
  };

  const header = (
    <View>
      <PageHead title="Notifications" />
      <UnderlineTabs
        tabs={[
          { key: "all", label: "All updates" },
          { key: "orders", label: "Orders" },
          { key: "payments", label: "Payments" },
        ]}
        value={tab}
        onChange={setTab}
        style={{ marginTop: 26, marginHorizontal: 20 }}
      />
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: "/settings/notifications", params: { side } })}
        style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", height: 60, marginTop: 12, marginHorizontal: 20, opacity: pressed ? 0.7 : 1 })}
      >
        <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: c.soft, alignItems: "center", justifyContent: "center" }}>
          <DFilter size={20} color={c.text} />
        </View>
        <View style={{ flex: 1, marginLeft: 13, alignSelf: "stretch", flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: c.rule }}>
          <T size={16} weight={600} lh={21} style={{ flex: 1 }}>
            Notification settings
          </T>
          <DRight size={18} color={c.text} />
        </View>
      </Pressable>
    </View>
  );

  // A day eyebrow above the first notification of each day
  const DAY = 24 * 60 * 60 * 1000;
  const dayName = (at: number) => (lagosDay(at) === lagosDay(Date.now()) ? "Today" : lagosDay(at) === lagosDay(Date.now() - DAY) ? "Yesterday" : dayLabel(at));

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: c.canvas }}>
      <Reveal index={0}>
      <TopBar
        brand
        onBack={() => (router.canGoBack() ? router.back() : router.replace(side === "farm" ? "/dashboard" : "/home"))}
        right={anyUnread ? <Link label="Mark all read" onPress={markInboxRead} /> : undefined}
      />
      </Reveal>
      <FlatList
        CellRendererComponent={RevealCell}
        data={status === "LoadingFirstPage" ? [] : shown}
        keyExtractor={(n) => n._id}
        ListHeaderComponent={<Reveal index={1}>{header}</Reveal>}
        contentContainerStyle={{ paddingBottom: 40, flexGrow: 1 }}
        onEndReached={() => status === "CanLoadMore" && loadMore(PAGE)}
        onEndReachedThreshold={0.5}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          status === "LoadingFirstPage" ? (
            <Spinner style={{ marginTop: 40 }} />
          ) : results.length > 0 ? (
            <T size={15} lh={21} color="secondary" align="center" style={{ marginTop: 40, marginHorizontal: 20 }}>
              {tab === "orders" ? "No order updates yet." : "No payment updates yet."}
            </T>
          ) : (
            <View style={emptyWrap}>
              <EmptyState icon={Bell} title="Nothing new yet" message={side === "farm" ? "New orders, payments and reviews will show up here." : "Order updates, bills and pickup codes will show up here."} />
            </View>
          )
        }
        renderItem={({ item: n, index }) => {
          const fromFarmkeke = FROM_FARMKEKE[n.kind];
          const Icon = iconFor(n, !!fromFarmkeke);
          const prev = shown[index - 1];
          const newDay = !prev || lagosDay(prev.createdAt) !== lagosDay(n.createdAt);
          return (
            <View>
              {newDay ? <Eyebrow style={{ marginTop: 16, marginBottom: 2, marginLeft: 21 }}>{dayName(n.createdAt)}</Eyebrow> : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${n.read ? "" : "Unread. "}${n.title}. ${n.body}`}
                onPress={() => open(n)}
                style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", minHeight: 70, marginHorizontal: 20, opacity: pressed ? 0.7 : 1 })}
              >
                <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: c.soft, alignItems: "center", justifyContent: "center" }}>
                  <Icon size={20} color={c.text} />
                  {!n.read ? <View style={{ position: "absolute", top: 3, right: 0, width: 8, height: 8, borderRadius: 4, backgroundColor: c.accent }} /> : null}
                </View>
                <View style={{ flex: 1, marginLeft: 13, alignSelf: "stretch", flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: c.rule }}>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    {fromFarmkeke ? (
                      <T size={11} weight={700} lh={14} color="accent" style={{ marginBottom: 2 }}>
                        {fromFarmkeke}
                      </T>
                    ) : null}
                    <T size={16} weight={600} lh={21} numberOfLines={1}>
                      {n.title}
                    </T>
                    <T size={13} lh={17} color="secondary" numberOfLines={fromFarmkeke ? undefined : 2} style={{ marginTop: 3 }}>
                      {n.body}
                    </T>
                  </View>
                  <T size={13} weight={600} lh={17} color="accent" style={{ marginLeft: 12 }}>
                    {timeAgo(n.createdAt)}
                  </T>
                </View>
              </Pressable>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

// Labels for messages from Farmkeke staff
const FROM_FARMKEKE: Record<string, string> = { broadcast: "From Farmkeke", offer: "Offer" };

function timeAgo(at: number) {
  const minutes = Math.round((Date.now() - at) / 60000);
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d`;
  return new Date(at).toLocaleDateString("en-NG", { day: "numeric", month: "short" });
}

// Clear of the settings row above, centred in the space that is left.
const emptyWrap = { flexGrow: 1, justifyContent: "center", paddingTop: 48, paddingBottom: 72 } as const;
