// M-91 Contact support (and F-91 for farmers, with ?side=farm): earlier
// conversations with Farmkeke support, and a new message about an order or
// anything else, with photos. Replies arrive in the app (and by email).
// Look: 050.
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Linking, Platform, TextInput, View } from "react-native";
import { Page } from "@/components/design/Page";
import { Action, ChoiceChip, Eyebrow, NavRow, PageHead, T, ts } from "@/components/design/primitives";
import { DArrow, DCamera, DChat, DMail, DPhone } from "@/components/icons/design";
import { SUPPORT_EMAIL, SUPPORT_PHONE, SUPPORT_PHONE_TEL } from "@/content/help";
import { AttachmentStrip } from "@/features/chat/AttachmentStrip";
import { useAttachments } from "@/features/chat/useAttachments";
import { dayMonth } from "@/features/orders/format";
import { errorCode } from "@/lib/errors";
import { useEnsureIdentity } from "@/lib/session";
import { useTheme } from "@/theme/theme";

export default function Support() {
  const { c } = useTheme();
  const params = useLocalSearchParams<{ side?: string; orderId?: string }>();
  const side = params.side === "farm" ? "farm" : "shop";
  const tickets = useQuery(api.support.mine, { side });
  const orders = useQuery(api.support.orderChoices, { side });
  const open = useMutation(api.support.open);
  const generateUploadUrl = useMutation(api.chat.generateUploadUrl);
  const ensureIdentity = useEnsureIdentity();
  const photos = useAttachments(() => generateUploadUrl({}), 4);
  const [orderId, setOrderId] = useState<string | null>(params.orderId ?? null);
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const send = async () => {
    if (!body.trim() && photos.ids.length === 0) return setError("Write a message, or add a photo.");
    if (photos.uploading) return;
    setBusy(true);
    setError(null);
    try {
      await ensureIdentity();
      const { ticketId } = await open({ side, body: body.trim(), photoIds: photos.ids, orderId: (orderId ?? undefined) as Id<"orders"> | undefined });
      router.replace({ pathname: "/support/[ticketId]", params: { ticketId } });
    } catch (e) {
      setBusy(false);
      const code = errorCode(e);
      setError(code === "RATE_LIMITED" ? "You've sent a lot of messages. Wait a little, then try again." : code === "BLOCKED" ? `This account can't message support. Email ${SUPPORT_EMAIL}.` : "That didn't send. Check your connection and try again.");
    }
  };

  return (
    <Page
      brand
      onBack={() => (router.canGoBack() ? router.back() : router.replace(side === "farm" ? "/farm" : "/account"))}
      footer={
        <>
          {error ? (
            <T size={14} lh={19} color="danger">
              {error}
            </T>
          ) : null}
          <Action label="Send to Farmkeke" icon={DArrow} loading={busy} disabled={photos.uploading} onPress={() => void send()} />
        </>
      }
    >
      <PageHead title="Contact support" detail="A member of our team usually replies within a few hours." />

      {tickets && tickets.length > 0 ? (
        <View style={{ marginTop: 26, marginHorizontal: 20 }}>
          <Eyebrow>Your conversations</Eyebrow>
          <View style={{ marginTop: 6 }}>
            {tickets.slice(0, 5).map((t) => (
              <NavRow
                key={t._id}
                icon={DChat}
                iconColor="text"
                title={`${t.number ?? "Support"}${t.order ? ` · ${t.order.number}` : ""}${t.unread ? " •" : ""}`}
                subtitle={`${t.status === "resolved" ? "Resolved • " : ""}${dayMonth(t.lastMessageAt)} • ${t.preview ?? ""}`}
                onPress={() => router.push({ pathname: "/support/[ticketId]", params: { ticketId: t._id } })}
              />
            ))}
          </View>
        </View>
      ) : null}

      <T size={20} weight={700} lh={26} ls={-3} style={{ marginTop: 22, marginHorizontal: 20 }}>
        New message
      </T>
      {orders && orders.length > 0 ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 14, marginHorizontal: 20 }} accessibilityRole="radiogroup">
          <ChoiceChip label="Not about an order" on={orderId === null} onPress={() => setOrderId(null)} />
          {orders.slice(0, 6).map((o) => (
            <ChoiceChip key={o.orderId} label={`${o.number} · ${side === "shop" ? o.farmName : o.consumerFirstName}`} on={orderId === o.orderId} onPress={() => setOrderId(o.orderId)} />
          ))}
        </View>
      ) : null}
      <View style={{ marginTop: 14, marginHorizontal: 20, minHeight: 120, borderRadius: 17, borderWidth: 1, borderColor: c.rule, backgroundColor: c.card, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12 }}>
        <TextInput
          value={body}
          onChangeText={(t) => {
            setBody(t);
            setError(null);
          }}
          placeholder="Tell us what's happening"
          placeholderTextColor={c.secondary}
          multiline
          maxLength={4000}
          accessibilityLabel="Message"
          style={[ts(15, 400, 20), { minHeight: 94, color: c.text, padding: 0, textAlignVertical: "top" }, Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null]}
        />
      </View>
      {photos.items.length > 0 ? (
        <View style={{ marginTop: 12, marginHorizontal: 20 }}>
          <AttachmentStrip items={photos.items} onRemove={photos.remove} onRetry={photos.retry} full={photos.full} size={64} />
        </View>
      ) : null}
      <View style={{ marginTop: 6, marginHorizontal: 20 }}>
        <NavRow icon={DCamera} iconColor="text" title={photos.items.length > 0 ? `Add a photo (${photos.items.length} of 4)` : "Add a photo"} onPress={photos.full ? undefined : () => void photos.add()} />
        <NavRow icon={DMail} iconColor="text" title="Prefer email?" subtitle={SUPPORT_EMAIL} onPress={() => void Linking.openURL(`mailto:${SUPPORT_EMAIL}`)} />
        <NavRow icon={DPhone} iconColor="text" title="Prefer to call?" subtitle={`${SUPPORT_PHONE} · Mon to Sat, 8am to 8pm`} onPress={() => void Linking.openURL(`tel:${SUPPORT_PHONE_TEL}`)} last />
      </View>
    </Page>
  );
}
