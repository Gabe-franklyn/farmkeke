// Farm tab: the farm's profile and settings, money, buyers, help, and
// Switch to shopping (F-13). Look: 071.
import { api } from "@convex/_generated/api";
import { Stagger } from "@/components/motion/reveal";
import { useQuery } from "convex/react";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Action, Link, Spinner, T, TabHeader } from "@/components/design/primitives";
import { DBell, DCard, DChart, DChat, DClock, DDoc, DGuide, DMail, DOrders, DStar, DStore, DSupport, DTruck } from "@/components/icons/design";
import { LinkRow, RoundButton, Section, Tile } from "@/features/farm/ui";
import { LEAD_TIMES } from "@/features/farmer/constants";
import { SetupCard, setupDone } from "@/features/farmer/SetupCard";
import { SwitchModeSheet } from "@/features/farmer/SwitchModeSheet";
import { AppearanceRow } from "@/features/settings/Appearance";
import { usePush } from "@/store/push";
import { useTheme } from "@/theme/theme";

export default function FarmTab() {
  const { c } = useTheme();
  const farm = useQuery(api.farms.mine);
  const rating = useQuery(api.reviews.mySummary);
  const unreadChats = useQuery(api.chat.unread, { side: "farm" }) ?? 0;
  const unreadAlerts = useQuery(api.notifications.unreadCount, { side: "farm" }) ?? 0;
  const pushStatus = usePush((s) => s.status);
  const [switching, setSwitching] = useState(false);
  const leadTime = farm ? LEAD_TIMES.find((l) => l.value === farm.leadTimeHours) : undefined;
  const lead = leadTime ? (leadTime.value <= 4 ? "Ready the same day" : `Ready in ${leadTime.label}`) : undefined;

  const tiles = (
    <View style={{ flexDirection: "row", gap: 9 }}>
      <Tile icon={DStar} label="Reviews" value={rating?.average != null ? rating.average.toFixed(1) : ""} onPress={() => router.push("/farm/reviews")} />
      <Tile icon={DChat} label="Messages" value={unreadChats > 0 ? String(unreadChats) : ""} onPress={() => router.push("/farm-messages")} />
      <Tile icon={DMail} label="Inbox" value={unreadAlerts > 0 ? String(unreadAlerts) : ""} onPress={() => router.push({ pathname: "/notifications", params: { side: "farm" } })} />
    </View>
  );

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: c.canvas }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <Stagger from={1}>
        <TabHeader
          style={{ marginTop: 3 }}
          brandWidth={128}
          right={<RoundButton icon={DBell} label={unreadAlerts > 0 ? `Notifications, ${unreadAlerts} new` : "Notifications"} dot={unreadAlerts > 0} onPress={() => router.push({ pathname: "/notifications", params: { side: "farm" } })} />}
        />
        {farm ? (
          <Pressable accessibilityRole="button" accessibilityLabel={`${farm.name}. Business profile`} onPress={() => router.push("/farm-settings/profile")} style={{ marginTop: 23, marginHorizontal: 20 }}>
            <T size={32} weight={700} lh={35} ls={-3} accessibilityRole="header" numberOfLines={2}>
              {farm.name}
            </T>
            <T size={15} lh={20} color="secondary" style={{ marginTop: 11 }}>
              {[`${farm.lga}, ${farm.state}`, "Verified", farm.trusted ? "Trusted" : null, farm.holidayMode ? "On holiday" : null].filter(Boolean).join("   ·   ")}
            </T>
          </Pressable>
        ) : (
          <Spinner style={{ marginTop: 40 }} />
        )}

        <View style={{ marginTop: 25, marginHorizontal: 20, gap: 24 }}>
          {farm && setupDone(farm.checklist) < 3 ? <SetupCard checklist={farm.checklist} /> : null}

          <Section title="Buyers">{tiles}</Section>

          <Section title="Money">
            <View>
              <LinkRow icon={DCard} label="Bank account" value={farm ? `${farm.bankName} ••${farm.accountLast4}` : undefined} onPress={() => router.push("/farm/payout-account")} />
              <LinkRow icon={DChart} label="Earnings" onPress={() => router.navigate("/earnings")} />
              <LinkRow icon={DOrders} label="Activity" onPress={() => router.push("/farm/transactions")} />
            </View>
          </Section>

          <Section title="Manage farm">
            <View>
              <LinkRow icon={DStore} label="Business profile" onPress={() => router.push("/farm-settings/profile")} />
              <LinkRow icon={DTruck} label="Fulfilment" value={lead} onPress={() => router.push("/farm-settings/fulfilment")} />
              <LinkRow icon={DClock} label="Availability" value={farm ? (farm.holidayMode ? "On holiday" : `${farm.openDays.length} ${farm.openDays.length === 1 ? "day" : "days"} a week`) : undefined} onPress={() => router.push("/farm-settings/availability")} />
              <LinkRow icon={DDoc} label="Documents" onPress={() => router.push("/farm-settings/documents")} />
              <LinkRow icon={DBell} label="Alerts" value={pushStatus === "granted" ? "Push on" : pushStatus === "unavailable" ? undefined : "Push off"} onPress={() => router.push({ pathname: "/settings/notifications", params: { side: "farm" } })} />
              <AppearanceRow />
            </View>
          </Section>

          <Section title="Help">
            <View>
              <LinkRow icon={DGuide} label="Guides" onPress={() => router.push("/farm-settings/help")} />
              <LinkRow icon={DSupport} label="Contact support" onPress={() => router.push("/farm-settings/support")} />
              <LinkRow icon={DDoc} label="Farmer terms" onPress={() => router.push("/farm-settings/terms")} />
            </View>
          </Section>

          <Action label="Switch to shopping" variant="soft" onPress={() => setSwitching(true)} />
          <Link label="Delete account" color="danger" onPress={() => router.push({ pathname: "/settings/delete-account", params: { farm: "1" } })} style={{ alignSelf: "center" }} />
        </View>
        </Stagger>
      </ScrollView>
      <SwitchModeSheet visible={switching} onClose={() => setSwitching(false)} />
    </SafeAreaView>
  );
}
