// M-72 Refund status (payments/refunds.forOrder): how much, back to which
// payment method, and where it's up to, with the reference to give a bank.
// With no refund yet it shows the 037 state.
import { api } from "@convex/_generated/api";
import { useConvexAuth, useQuery } from "convex/react";
import { router, useLocalSearchParams } from "expo-router";
import { Linking, View } from "react-native";
import { Receipt, Stages, type Stage } from "@/components/design/order";
import { Page } from "@/components/design/Page";
import { Eyebrow, Guidance, Link, PageHead, Spinner, T } from "@/components/design/primitives";
import { StateScreen } from "@/components/design/StateScreen";
import { DCard, DInfo } from "@/components/icons/design";
import { dayTime } from "@/features/orders/format";
import { useOrder } from "@/features/orders/useOrder";
import { formatNaira } from "@/lib/money";
import { statusCard, useScheme } from "@/theme/theme";

/** "Card ending 4081" → "card ending 4081"; "Your bank account" → "bank account" */
const methodPhrase = (label: string) => label.replace(/^Your /, "").replace(/^\w/, (c) => c.toLowerCase());

export default function Refund() {
  useScheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isLoading } = useConvexAuth();
  const access = useOrder(id);
  const refunds = useQuery(api.payments.refunds.forOrder, isLoading ? "skip" : { orderId: id });

  const back = () => (router.canGoBack() ? router.back() : router.replace({ pathname: "/order/[id]", params: { id } }));
  if (access.state === "loading" || refunds === undefined) {
    return (
      <Page brand onBack={back}>
        <PageHead title="Refund" />
        <Spinner style={{ marginTop: 60 }} />
      </Page>
    );
  }
  const r = refunds[refunds.length - 1];
  if (access.state === "missing" || !r) {
    // 037: no refund yet
    return (
      <StateScreen
        art="037"
        icon={DCard}
        eyebrow="Refund"
        title="No refund yet"
        message="If a refund is approved, you'll see its progress here. We'll also notify you."
        onBack={back}
        action={{ label: "Back to order", onPress: back }}
      />
    );
  }
  const o = access.order;
  const sent = r.status === "processing" || r.status === "processed" || !!r.sentAt;
  const settled = r.status === "processed" && !!r.settledAt;
  const failed = r.status === "failed";
  const pill = failed ? "Delayed, we're on it" : settled ? "In your account" : sent ? "On its way to you" : "Being sent";

  const stages: Stage[] = [
    { title: `Decision made: ${r.kind === "part" ? "part refund" : "full refund"}`, note: dayTime(r.decidedAt), state: "done" },
    {
      title: failed ? "Refund delayed" : "Refund sent",
      note: failed
        ? "Something went wrong sending it. Our team is retrying and will contact you."
        : sent
          ? `${r.sentAt ? `${dayTime(r.sentAt)} · ` : ""}Back to your ${methodPhrase(r.methodLabel)}`
          : "Usually within a few minutes",
      state: sent ? "done" : "current",
    },
    { title: "With your bank", note: sent && !settled ? "Banks usually take 3 to 10 working days to show it on your statement" : undefined, state: settled ? "done" : sent ? "current" : "todo" },
    { title: "In your account", note: r.settledAt ? dayTime(r.settledAt) : undefined, state: settled ? "done" : "todo" },
  ];

  return (
    <Page brand onBack={back}>
      <PageHead title="Refund" detail={`${o.number}   ·   ${pill}`} />
      <View style={{ marginTop: 25, marginHorizontal: 20, borderRadius: 25, padding: 20, backgroundColor: statusCard.surface }}>
        <Eyebrow color={statusCard.accent}>{`Refund for ${o.number}`}</Eyebrow>
        <T size={34} weight={700} lh={40} ls={-3} color="#FFFFFF" style={{ marginTop: 10 }}>
          {formatNaira(r.amountKobo)}
        </T>
        <T size={14} lh={19} color={statusCard.text} style={{ marginTop: 6 }}>
          {r.reason}
        </T>
      </View>
      <Stages stages={stages} style={{ marginTop: 22, marginHorizontal: 23 }} />
      <Receipt
        dense
        rows={[
          { label: "Refund method", value: r.methodLabel },
          { label: "Refund reference", value: r.reference },
          { label: "Refunded by", value: "Farmkeke" },
          { label: "Order total", value: formatNaira(o.totalKobo) },
        ]}
        style={{ marginTop: 14, marginHorizontal: 20 }}
      />
      <Guidance icon={DInfo} style={{ marginTop: 14, marginHorizontal: 20 }}>
        Not received after 10 working days? Share the refund reference with your bank, or ask us to check.
      </Guidance>
      <Link
        label="Contact support"
        onPress={() => void Linking.openURL(`mailto:support@farmkeke.com?subject=${encodeURIComponent(`Refund for order ${o.number}`)}`)}
        style={{ alignSelf: "center", marginTop: 18 }}
      />
    </Page>
  );
}
