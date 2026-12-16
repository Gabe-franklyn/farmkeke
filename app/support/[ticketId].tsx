// M-91 / F-91 One conversation with Farmkeke support. Writing again reopens a
// resolved one. Look: 051.
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Page } from "@/components/design/Page";
import { Guidance, PageHead, Spinner, TopBar } from "@/components/design/primitives";
import { StateScreen } from "@/components/design/StateScreen";
import { DSupport } from "@/components/icons/design";
import { ChatThread } from "@/features/chat/ChatThread";
import { useTheme } from "@/theme/theme";

export default function SupportTicket() {
  const { c } = useTheme();
  const { ticketId } = useLocalSearchParams<{ ticketId: string }>();
  const id = ticketId as Id<"supportTickets">;
  const ticket = useQuery(api.support.get, { ticketId: id });
  const { results, status, loadMore } = usePaginatedQuery(api.support.messages, ticket ? { ticketId: id } : "skip", { initialNumItems: 30 });
  const send = useMutation(api.support.send);
  const markRead = useMutation(api.support.markRead);
  const generateUploadUrl = useMutation(api.chat.generateUploadUrl);

  const unread = ticket?.unread === true;
  useEffect(() => {
    if (unread) void markRead({ ticketId: id }).catch(() => undefined);
  }, [unread, markRead, id]);

  const back = () => (router.canGoBack() ? router.back() : router.replace("/support"));
  if (ticket === undefined) {
    return (
      <Page brand onBack={back}>
        <PageHead title="Farmkeke support" />
        <Spinner style={{ marginTop: 40 }} />
      </Page>
    );
  }
  if (ticket === null) {
    return (
      <StateScreen
        art="096"
        icon={DSupport}
        tone="warm"
        eyebrow="Support"
        title="We couldn't open this conversation"
        message="It may belong to another account or phone."
        onBack={back}
        action={{ label: "Contact support", onPress: () => router.replace("/support") }}
      />
    );
  }

  const about = ticket.order ? `About order ${ticket.order.number}` : ticket.about?.listingName ? `About ${ticket.about.listingName}` : null;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.canvas }} edges={["top"]}>
      <TopBar brand onBack={back} />
      <ChatThread
        messages={results.map((m) => ({ _id: m._id, mine: m.mine, body: m.body, photos: m.photos, at: m.at, staff: m.from === "staff", authorName: m.mine ? null : m.authorName }))}
        otherName="Farmkeke support"
        loading={status === "LoadingFirstPage" || status === "LoadingMore"}
        onLoadMore={() => status === "CanLoadMore" && loadMore(30)}
        startAtTop
        header={
          <View>
            <PageHead title="Farmkeke support" detail={[ticket.number, ticket.status === "resolved" ? "Resolved" : "Open", about].filter(Boolean).join(" · ")} style={{ marginHorizontal: 0, marginTop: 17 }} />
            <Guidance icon={DSupport} style={{ marginTop: 25 }}>
              A person usually replies within a few hours. We'll email you too.
            </Guidance>
          </View>
        }
        canSend
        placeholder={ticket.status === "resolved" ? "Write to reopen this conversation" : "Write a message…"}
        maxPhotos={4}
        generateUploadUrl={() => generateUploadUrl({})}
        onSend={async (body, photoIds) => {
          await send({ ticketId: id, body, photoIds: photoIds as Id<"_storage">[] });
        }}
      />
    </SafeAreaView>
  );
}
