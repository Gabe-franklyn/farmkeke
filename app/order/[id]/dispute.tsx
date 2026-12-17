// M-69 Dispute detail: where the case is (reported, the farm's reply,
// Farmkeke's decision), what it's about, and the messages between the
// shopper, the farm and Farmkeke support. Any refund comes from Farmkeke and
// links to its status (M-72).
import { api } from "@convex/_generated/api";
import { Reveal, Stagger } from "@/components/motion/reveal";
import type { Id } from "@convex/_generated/dataModel";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ItemLine, OrderTicket, Stages, type Stage } from "@/components/design/order";
import { Page } from "@/components/design/Page";
import { Link, PageHead, Spinner, T, TopBar } from "@/components/design/primitives";
import { StateScreen } from "@/components/design/StateScreen";
import { DInfo, DRight } from "@/components/icons/design";
import { ChatThread } from "@/features/chat/ChatThread";
import { dayTime } from "@/features/orders/format";
import { useOrder } from "@/features/orders/useOrder";
import { formatNaira } from "@/lib/money";
import { useTheme } from "@/theme/theme";

export default function Dispute() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isLoading } = useConvexAuth();
  // Load through the order first: a bad link (not an order id) shows "not found" instead of failing
  const access = useOrder(id);
  const known = !isLoading && access.state === "ok" && !access.order.viewOnly;
  const found = useQuery(api.disputes.forOrder, known ? { orderId: id as Id<"orders"> } : "skip");
  const d = access.state === "loading" ? undefined : known ? found : null;
  const send = useMutation(api.disputes.sendMessage);
  const markRead = useMutation(api.disputes.markRead);
  const generateUploadUrl = useMutation(api.disputes.generateUploadUrl);

  const unread = d?.unread === true;
  useEffect(() => {
    if (d && unread) void markRead({ as: "consumer", disputeId: d._id }).catch(() => undefined);
  }, [d, unread, markRead]);

  const back = () => (router.canGoBack() ? router.back() : router.replace({ pathname: "/order/[id]", params: { id } }));
  if (d === undefined) {
    return (
      <Page brand onBack={back}>
        <PageHead title="Problem report" />
        <Spinner style={{ marginTop: 60 }} />
      </Page>
    );
  }
  if (d === null) {
    return (
      <StateScreen
        art="037"
        icon={DInfo}
        tone="warm"
        eyebrow="Problem report"
        title="No problem report on this order"
        message="If something's wrong with an order you haven't confirmed, you can report it from the order."
        onBack={back}
        action={{ label: "Back to order", onPress: back }}
      />
    );
  }

  const status = d.status === "resolved" ? "Decided" : d.status === "farmer_responded" ? "Farm replied · we're reviewing" : d.farmReplyOverdue ? "Farmkeke is reviewing" : "Waiting for the farm";
  const stages: Stage[] = [
    { title: "Report received", note: dayTime(d.reportedAt), state: "done" },
    {
      title: d.farmResponse ? `${d.farmName} replied` : d.farmReplyOverdue ? "No reply from the farm" : "Farm response",
      note: d.farmResponse ? dayTime(d.farmResponse.at) : d.farmReplyOverdue ? "We'll decide without their reply" : `By ${dayTime(d.farmReplyBy)}`,
      state: d.farmResponse || d.farmReplyOverdue ? "done" : d.status === "open" ? "current" : "todo",
    },
    {
      title: d.decision ? "Farmkeke decided" : "Farmkeke decides",
      note: d.decision?.at ? dayTime(d.decision.at) : `Usually by ${dayTime(d.decideBy)}`,
      state: d.decision ? "done" : d.status === "farmer_responded" || d.farmReplyOverdue ? "current" : "todo",
    },
  ];

  const header = (
    <View>
      <Stagger from={1}>
      <PageHead title="Problem report" detail={`${d.number}   ·   ${d.orderNumber}`} style={styles.noSides} />
      <OrderTicket art="036" eyebrow={status.toUpperCase()} title={d.reasonLabel} detail={`${formatNaira(d.amountKobo)} in question • ${d.farmName}`} style={styles.ticket} />

      {d.decision ? (
        <View style={[styles.block, { backgroundColor: c.selection }]}>
          <T size={17} weight={700} lh={23}>
            {d.decision.outcome === "refunded" ? "You'll get a full refund" : d.decision.outcome === "split" ? "You'll get a part refund" : "No refund"}
          </T>
          {d.decision.refundKobo > 0 ? (
            <T size={14} lh={19} color="secondary">
              Refund to you: {formatNaira(d.decision.refundKobo)}
            </T>
          ) : null}
          {d.decision.note ? <T size={15} lh={21}>{d.decision.note}</T> : null}
          {d.decision.refundKobo > 0 ? <Link label="View refund" icon={DRight} onPress={() => router.push({ pathname: "/order/[id]/refund", params: { id } })} /> : null}
        </View>
      ) : null}

      <Stages stages={stages} style={styles.stages} />

      <View style={styles.items}>
        {d.items.map((it) => (
          <ItemLine
            key={it.index}
            name={it.name}
            detail={`${it.affectedQuantity} of ${it.quantity} ${it.unitLabel}`}
            price={formatNaira(it.affectedKobo)}
            imageUrl={access.state === "ok" ? (access.order.items.find((x) => x.index === it.index)?.imageUrl ?? null) : null}
          />
        ))}
      </View>
      {d.photos.length > 0 ? (
        <View style={styles.photos}>
          {d.photos.map((uri) => (
            <Image key={uri} source={{ uri }} style={[styles.photo, { backgroundColor: c.soft }]} contentFit="cover" />
          ))}
        </View>
      ) : null}

      {d.farmResponse ? (
        <View style={[styles.block, { backgroundColor: c.soft }]}>
          <View style={styles.line}>
            <T size={15} weight={600} lh={20} style={styles.flex}>
              {d.farmName}'s reply
            </T>
            {d.farmResponse.stanceLabel ? (
              <T size={13} weight={600} lh={17} color={d.farmResponse.stance === "disagrees" ? "danger" : "accent"}>
                {d.farmResponse.stanceLabel}
              </T>
            ) : null}
          </View>
          <T size={15} lh={21}>
            {d.farmResponse.note}
          </T>
        </View>
      ) : null}
      </Stagger>
    </View>
  );

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.canvas }]} edges={["top"]}>
      <Reveal index={0}>
      <TopBar brand onBack={back} />
      </Reveal>
      <ChatThread
        messages={d.messages.map((m) => ({
          _id: m._id,
          mine: m.mine,
          body: m.body,
          photos: m.photos,
          at: m.at,
          staff: m.from === "staff",
          authorName: m.from === "staff" ? (m.authorName ?? "Farmkeke support") : m.from === "farmer" ? d.farmName : null,
        })).reverse()}
        loading={false}
        startAtTop
        header={header}
        canSend={d.canMessage}
        closedNote="This case is closed. If something's still not right, contact support."
        placeholder="Write a message…"
        maxPhotos={6}
        generateUploadUrl={() => generateUploadUrl({})}
        onSend={async (body, photoIds) => {
          await send({ as: "consumer", disputeId: d._id, body, photoIds: photoIds as Id<"_storage">[] });
        }}
      />
      {d.status === "resolved" ? (
        <Link label="Contact support" onPress={() => router.push({ pathname: "/support", params: { orderId: id } })} style={styles.support} />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  noSides: { marginHorizontal: 0, marginTop: 17 },
  ticket: { marginTop: 25 },
  block: { marginTop: 18, borderRadius: 18, padding: 16, gap: 6 },
  stages: { marginTop: 20, marginLeft: 3 },
  items: { marginTop: 6 },
  line: { flexDirection: "row", alignItems: "center", gap: 12 },
  photos: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  photo: { width: 72, height: 72, borderRadius: 14 },
  support: { alignSelf: "center", paddingVertical: 14 },
});
