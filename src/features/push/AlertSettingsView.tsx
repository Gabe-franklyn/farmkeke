// M-88 (shopper) and F-75 (farmer) Notification settings: this phone's push
// permission, then every alert type against its channels (push, SMS,
// email), one channel per tab (044). Money alerts are always on. SMS is offered only where an alert
// sends texts, and email only with an email on file.
import { api } from "@convex/_generated/api";
import type { FunctionReturnType } from "convex/server";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { Page } from "@/components/design/Page";
import { Guidance, NavRow, PageHead, Spinner, Switch, T, UnderlineTabs } from "@/components/design/primitives";
import type { IconComponent } from "@/components/icons";
import { DBell, DCard, DChat, DClock, DHeart, DHelp, DInfo, DLeaf, DMail, DOrders, DStar, DStore, DTruck } from "@/components/icons/design";
import { useTheme } from "@/theme/theme";
import type { PushStatus } from "./push";

export type AlertPrefs = NonNullable<FunctionReturnType<typeof api.notifications.preferences>>;
export type Channel = "push" | "sms" | "email";

const COLS: { key: Channel; label: string }[] = [
  { key: "push", label: "Push" },
  { key: "sms", label: "SMS" },
  { key: "email", label: "Email" },
];

// Short lines for each alert type; the backend's longer description is the fallback
const SHORT: Record<string, string> = {
  "shop:order_updates": "Accepted, ready and on the way",
  "shop:messages": "Replies from farmers",
  "shop:reminders": "Confirm and review orders",
  "shop:back_in_stock": "Saved items return",
  "shop:offers": "Seasonal offers",
  "farm:orders": "New orders, deadlines, riders",
  "farm:problems": "Reports and decisions",
  "farm:messages": "Buyers and support",
  "farm:listings": "Approvals and low stock",
  "farm:reviews": "New ratings",
};

const SMS_NOTE = {
  shop: "Texts only go out for your bill.",
  farm: "Texts only go out for bank account changes.",
};

const ICONS: Record<string, IconComponent> = {
  order_updates: DTruck,
  payments: DCard,
  money: DCard,
  messages: DChat,
  reminders: DClock,
  back_in_stock: DHeart,
  offers: DLeaf,
  orders: DOrders,
  problems: DHelp,
  listings: DStore,
  reviews: DStar,
};

/** This phone's push permission: the selection-tint card with a switch (044). */
function PushCard({ status, onEnable }: { status: PushStatus | null; onEnable: () => void }) {
  const { c } = useTheme();
  const on = status === "granted";
  const subtitle =
    status === "granted" ? "Enabled on this phone" : status === "unavailable" ? "Open Farmkeke on your phone to turn it on" : status === "denied" ? "Turn it on in your phone's Settings" : "Get updates the moment they happen";
  return (
    <View style={{ flexDirection: "row", alignItems: "center", minHeight: 70, marginTop: 12, marginHorizontal: 20, borderRadius: 16, backgroundColor: on ? c.selection : c.soft, paddingLeft: 17, paddingRight: 15, paddingVertical: 12 }}>
      <DBell size={22} color={c.text} />
      <View style={{ flex: 1, marginLeft: 16 }}>
        <T size={16} weight={600} lh={21}>
          Push notifications
        </T>
        <T size={13} lh={17} color="secondary" style={{ marginTop: 3 }}>
          {subtitle}
        </T>
      </View>
      {status === "unavailable" ? null : <Switch value={on} label="Push notifications" disabled={on} onChange={onEnable} />}
    </View>
  );
}

export function AlertSettingsView({
  side,
  prefs,
  status,
  onToggle,
  onEnablePush,
}: {
  side: "shop" | "farm";
  prefs: AlertPrefs | null | undefined;
  status: PushStatus | null;
  onToggle: (alert: string, channel: Channel, on: boolean) => void;
  onEnablePush: () => void;
}) {
  const { c } = useTheme();
  const [channel, setChannel] = useState<Channel>("push");
  return (
    <Page brand onBack={() => (router.canGoBack() ? router.back() : router.replace(side === "farm" ? "/farm" : "/account"))}>
      <PageHead title="Notifications" />
      <UnderlineTabs tabs={COLS} value={channel} onChange={setChannel} style={{ marginTop: 26, marginHorizontal: 20 }} />
      {channel === "push" ? <PushCard status={status} onEnable={onEnablePush} /> : null}

      {prefs === undefined ? (
        <Spinner style={{ marginTop: 40 }} />
      ) : prefs === null ? (
        <Guidance icon={DInfo} style={{ marginTop: 20, marginHorizontal: 20 }}>
          Sign in to choose your alerts. Your choices are saved to your account.
        </Guidance>
      ) : (
        <>
          <T size={20} weight={700} lh={26} ls={-3} style={{ marginTop: 20, marginHorizontal: 20 }}>
            {side === "farm" ? "Farm alerts" : "Shopping alerts"}
          </T>
          <View style={{ marginTop: 4, marginHorizontal: 20 }}>
            {prefs.alerts.map((a, i) => {
              const offered = channel === "sms" ? a.smsAvailable : channel === "email" ? prefs.hasEmail : true;
              return (
                <NavRow
                  key={a.alert}
                  icon={ICONS[a.alert] ?? DBell}
                  iconColor="text"
                  title={a.title}
                  subtitle={a.locked ? "Always on for push, email and SMS" : !offered ? (channel === "sms" ? "Not sent by text" : "Add an email to get these") : (SHORT[`${side}:${a.alert}`] ?? a.description)}
                  last={i === prefs.alerts.length - 1}
                  right={
                    a.locked ? (
                      <T size={13} weight={600} lh={17} color="accent">
                        Required
                      </T>
                    ) : offered ? (
                      <Switch value={a[channel]} label={`${a.title}, ${channel === "sms" ? "SMS" : channel === "email" ? "Email" : "Push"}`} onChange={(on) => onToggle(a.alert, channel, on)} />
                    ) : (
                      <View style={{ width: 46 }} />
                    )
                  }
                />
              );
            })}
          </View>
          <Guidance icon={DMail} style={{ marginTop: 14, marginHorizontal: 20 }}>
            {`Changes save as you go. ${SMS_NOTE[side]}${prefs.hasEmail ? "" : " Add an email to your account to get alerts by email."}`}
          </Guidance>
        </>
      )}
    </Page>
  );
}
