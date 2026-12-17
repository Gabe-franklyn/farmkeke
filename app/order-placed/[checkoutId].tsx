// M-47 Order placed (design 030), with M-49 Save your details for guests. Clears the cart
// once the checkout is paid (pickup) or placed (delivery, paid later by
// bill). A guest can turn their details into an account; their orders move
// into it (startGuestClaim → sign up → claimGuestOrders).
import { useAuthActions } from "@convex-dev/auth/react";
import { api } from "@convex/_generated/api";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { successFeedback } from "@/lib/haptics";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Check, CheckCircle, Info, Receipt, ShieldCheck } from "@/components/icons";
import { Reveal, Stagger } from "@/components/motion/reveal";
import { Avatar, Button, Notice, PasswordRules, Skeleton, StatusScreen, Text, TextField } from "@/components/ui";
import type { Id } from "@convex/_generated/dataModel";
import { ConfirmContact } from "@/features/checkout/ConfirmContact";
import { useCheckoutDraft } from "@/features/checkout/draft";
import { plural } from "@/features/checkout/useQuote";
import { PushPrimer, usePrimer } from "@/features/push/PushPrimer";
import { errorCode } from "@/lib/errors";
import { formatNaira } from "@/lib/money";
import { displayPhone } from "@/lib/phone";
import { isEmail, passwordRules } from "@/lib/session";
import { useCart } from "@/store/cart";
import { claimPendingGuestOrders, useClaim } from "@/store/claim";
import { usePrefs } from "@/store/prefs";
import { colors, radii, spacing } from "@/theme/tokens";
import { fonts } from "@/theme/typography";
import { themed, useScheme, useTheme } from "@/theme/theme";
import { OrderTicket, Stages, type Stage } from "@/components/design/order";
import { Action, NavRow, Title, TopBar } from "@/components/design/primitives";
import { DArrow, DStore } from "@/components/icons/design";

export default function OrderPlaced() {
  const { c } = useTheme();
  const { checkoutId } = useLocalSearchParams<{ checkoutId: string }>();
  const { isLoading: authLoading } = useConvexAuth();
  const live = useQuery(api.orders.consumer.placedSummary, authLoading ? "skip" : { checkoutId });
  // A guest's delivery order waits for a code before it reaches the farm (audit SEC-06)
  const verify = useQuery(api.guestVerify.status, authLoading ? "skip" : { checkoutId: checkoutId as Id<"checkouts"> });
  // Keep showing the order while a guest becomes an account (the query is
  // briefly empty between sign-up and the orders moving over).
  const [kept, setKept] = useState<typeof live>(undefined);
  if (live && live !== kept) setKept(live);
  // null (not found) only when there was never anything to keep
  const summary = live ?? kept ?? live;
  const clearCart = useCart((s) => s.clear);
  const draft = useCheckoutDraft();

  const status = summary?.status;
  // A pickup checkout not paid yet goes to its payment screen
  const toPay = status === "awaiting_payment" && !summary?.payBy;
  const placedDelivery = summary?.fulfilment === "delivery" && status !== "abandoned";
  useEffect(() => {
    if (toPay) router.replace({ pathname: "/checkout/pay/[checkoutId]", params: { checkoutId } });
    if (status === "paid" || placedDelivery) {
      clearCart();
      if (draft.checkoutId === checkoutId) draft.finish(draft.placed);
    }
  }, [toPay, placedDelivery, status, checkoutId, clearCart, draft]);
  // A success buzz on iPhone, once, when the order has gone through
  const done = status === "paid" || placedDelivery;
  useEffect(() => {
    if (done) successFeedback();
  }, [done]);
  // M-48: after the first order, offer order updates by push
  const primer = usePrimer("shop", status === "paid" || placedDelivery, 1400);

  if (summary === undefined || toPay) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.body}>
          <Skeleton width={84} height={84} radius={42} />
          <Skeleton height={34} width={260} />
          <Skeleton height={200} radius={radii.lg} />
        </View>
      </SafeAreaView>
    );
  }
  if (summary === null) {
    return (
      <StatusScreen
        icon={Info}
        tone="pending"
        title="We couldn't find this order"
        message="It may have been placed on another phone or account."
        actions={<Button label="Back to shopping" variant="dark" size="large" pill fullWidth onPress={() => router.replace("/home")} />}
      />
    );
  }

  const first = summary.contact.name.trim().split(/\s+/)[0] ?? "";
  const orders = summary.orders;
  const delivery = summary.fulfilment === "delivery";
  // Every order is paid by bill once the farms accept (and, for delivery, it's priced)
  const unpaid = summary.status !== "paid";
  const billReady = unpaid && summary.status === "awaiting_payment" && !!summary.payToken;
  const street = summary.address?.street ?? (draft.placed?.checkoutId === checkoutId ? draft.placed.street : undefined);
  const many = orders.length > 1;

  const itemCount = orders.reduce((n, o) => n + o.itemCount, 0);
  const stages: Stage[] = [
    { title: many ? "Farms accept" : "Farm accepts", note: "Within 24 hours or the order is cancelled", state: "current" },
    delivery
      ? { title: "Delivery priced", note: "Pay within 12 hours of receiving the bill", state: "todo" }
      : { title: "Bill sent", note: "Pay within 12 hours of receiving the bill", state: "todo" },
    delivery
      ? { title: "Rider delivers", note: street ? [street, summary.address?.areaName].filter(Boolean).join(", ") : "To your address", state: "todo" }
      : { title: many ? "Collect at each farm" : "Collect at the farm", note: "We send the address and your 4-digit code", state: "todo" },
    { title: "Check your order", note: "Confirm receipt or report a problem", state: "todo" },
  ];
  const ticketDetail = verify?.needed
    ? `Confirm it’s you below and we’ll send your ${many ? "orders to the farms" : "order to the farm"}.`
    : unpaid
      ? `${plural(itemCount, "item")} • ${formatNaira(summary.itemsTotalKobo ?? summary.totalKobo)}${delivery ? " plus delivery" : ""}. Look for your bill in the app, by email or on ${displayPhone(summary.contact.phone)}.`
      : `${plural(itemCount, "item")} • ${formatNaira(summary.totalKobo)} paid. We’ll keep you posted in the app and by email.`;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.canvas }]}>
      <Reveal index={0}>
      <TopBar title={first ? `Thank you, ${first}` : "Thank you"} onBack={() => router.replace("/home")} />
      </Reveal>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Stagger from={1}>
        <Title size={32} style={styles.title}>
          {verify?.needed ? "Almost done" : many ? "Orders placed" : "Order placed"}
        </Title>
        <OrderTicket
          art="030"
          eyebrow={many ? `${orders.length} orders` : `${orders[0]?.number ?? ""}   /   ${orders[0]?.farmName ?? ""}`}
          title={billReady ? "Your bill is ready" : unpaid ? "Nothing to pay yet" : "Paid. Thank you"}
          detail={ticketDetail}
          action={billReady ? { label: `Pay ${formatNaira(summary.totalKobo)}`, onPress: () => router.push({ pathname: "/pay/[token]", params: { token: summary.payToken! } }) } : undefined}
          style={styles.ticket}
        />

        {verify?.needed ? <ConfirmContact checkoutId={checkoutId as Id<"checkouts">} status={verify} /> : null}

        {many ? (
          <View style={styles.orders}>
            {orders.map((o, i) => (
              <NavRow
                key={o._id}
                icon={DStore}
                title={`${o.number} · ${o.farmName}`}
                subtitle={`${plural(o.itemCount, "item")} · ${formatNaira(o.totalKobo)}${o.fulfilment === "delivery" ? (o.deliveryPricedAt || o.paid ? " with delivery" : " · delivery priced later") : ""}`}
                onPress={() => router.push({ pathname: "/order/[id]", params: { id: o._id } })}
                last={i === orders.length - 1}
              />
            ))}
          </View>
        ) : null}

        <Stages stages={stages} style={styles.stages} />

        {summary.isGuest ? <SaveDetails name={summary.contact.name} email={summary.contact.email ?? ""} count={orders.length} /> : null}
        </Stagger>
      </ScrollView>
      <View style={styles.footer}>
        <Action
          label={`Track your ${many ? "orders" : "order"}`}
          icon={DArrow}
          onPress={() => (orders.length === 1 ? router.replace({ pathname: "/order/[id]", params: { id: orders[0]!._id } }) : router.replace("/orders"))}
        />
      </View>
      <PushPrimer side="shop" visible={primer.open} onClose={primer.close} status={primer.status} />
    </SafeAreaView>
  );
}

// M-49
function SaveDetails({ name, email: initialEmail, count }: { name: string; email: string; count: number }) {
  useScheme();
  const { signIn } = useAuthActions();
  const startClaim = useMutation(api.orders.consumer.startGuestClaim);
  const claim = useMutation(api.orders.consumer.claimGuestOrders);
  const saveToken = useClaim((s) => s.save);
  const forgetToken = useClaim((s) => s.forget);
  const setAccountSignedIn = usePrefs((s) => s.setAccountSignedIn);
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [taken, setTaken] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<number | null>(null);

  const submit = async () => {
    const e: typeof errors = {};
    if (!isEmail(email)) e.email = "Enter your email address, e.g. name@example.com.";
    if (!passwordRules(password).every((r) => r.met)) e.password = "Use at least 8 characters, with letters and at least one number.";
    setErrors(e);
    setTaken(false);
    if (Object.keys(e).length > 0) return;
    setBusy(true);
    try {
      const { token } = await startClaim({});
      saveToken(token);
      await signIn("password", { flow: "signUp", email: email.trim(), password, name });
      setAccountSignedIn(true);
      const moved = await claimPendingGuestOrders(claim);
      setDone(moved ?? count);
    } catch (err) {
      const code = errorCode(err);
      if (code === "EMAIL_TAKEN") {
        // Keep the claim token: signing in moves the orders over.
        setTaken(true);
      } else {
        forgetToken();
        setErrors(
          code === "INVALID_EMAIL"
            ? { email: "Check the email address, e.g. name@example.com." }
            : code === "WEAK_PASSWORD"
              ? { password: "Use at least 8 characters, with letters and at least one number." }
              : { form: "We couldn't create your account. Check your connection and try again." },
        );
      }
    } finally {
      setBusy(false);
    }
  };

  if (done !== null) {
    return (
      <View style={[styles.card, styles.saved]} accessibilityLiveRegion="polite">
        <CheckCircle size={28} color={colors.forest} variant="solid" />
        <Text variant="heading">Your details are saved</Text>
        <Text variant="caption">
          {done > 0
            ? `Your ${plural(done, "order")} ${done === 1 ? "is" : "are"} now in your account. Track ${done === 1 ? "it" : "them"} from any phone.`
            : "You're signed in. Track your orders from any phone."}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.recommended}>
        <Text variant="small" color={colors.forest} style={styles.semibold}>
          Recommended
        </Text>
      </View>
      <Text variant="heading">Save your details as an account</Text>
      <Text variant="caption">
        Track {count > 1 ? "these orders" : "this order"} from any phone, check out faster and keep your addresses. Your{" "}
        {plural(count, "order")} will be added to your account.
      </Text>
      <TextField label="Email" value={email} onChangeText={setEmail} error={errors.email} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
      <TextField label="Create a password" password value={password} onChangeText={setPassword} error={errors.password} autoComplete="new-password" textContentType="newPassword" />
      {password.length > 0 ? <PasswordRules password={password} /> : null}
      {taken ? (
        <Notice tone="pending">
          <Text variant="caption" color={colors.pendingInk}>
            There's already an account with this email.{" "}
            <Text variant="label" color={colors.pendingInk} style={styles.underline} onPress={() => router.push("/sign-in")}>
              Sign in instead
            </Text>{" "}
            and we'll add your {plural(count, "order")} to it.
          </Text>
        </Notice>
      ) : null}
      {errors.form ? <Notice tone="error">{errors.form}</Notice> : null}
      <Button label="Create account" variant="black" size="large" fullWidth loading={busy} onPress={() => void submit()} />
      <Text variant="small">Without an account, only this phone can pay bills and report problems for this order.</Text>
    </View>
  );
}

const styles = themed(() => (StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1 },
  bold: { fontFamily: fonts.bold },
  semibold: { fontFamily: fonts.semibold },
  underline: { textDecorationLine: "underline" },
  body: { paddingHorizontal: 20, paddingBottom: 24, gap: 0 },
  title: { marginTop: 27, lineHeight: 35 },
  ticket: { marginTop: 26 },
  orders: { marginTop: 14 },
  stages: { marginTop: 28 },
  hero: { alignItems: "center", gap: spacing.sm, paddingBottom: spacing.sm },
  tick: { width: 84, height: 84, borderRadius: 42, backgroundColor: colors.lime, alignItems: "center", justifyContent: "center", marginBottom: spacing.xs },
  heroTitle: { fontFamily: fonts.displayBold },
  bill: { flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg, borderRadius: radii.lg + 4, backgroundColor: colors.pendingSoft },
  card: { backgroundColor: colors.white, borderRadius: radii.lg + 4, padding: spacing.lg, gap: spacing.md },
  cardHead: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  badge: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: radii.pill, paddingHorizontal: spacing.sm, paddingVertical: 4 },
  badgeHeld: { backgroundColor: colors.tint },
  badgePending: { backgroundColor: colors.pendingSoft },
  order: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  cardNote: { flexDirection: "row", gap: spacing.sm, padding: spacing.md, borderRadius: radii.md, backgroundColor: colors.surfaceSoft },
  step: { flexDirection: "row", alignItems: "flex-start", gap: spacing.md },
  stepNum: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.surfaceSoft, alignItems: "center", justifyContent: "center" },
  stepNumOn: { backgroundColor: colors.lime },
  saved: { alignItems: "flex-start" },
  recommended: { alignSelf: "flex-start", backgroundColor: colors.tint, borderRadius: radii.pill, paddingHorizontal: spacing.sm, paddingVertical: 3 },
  footer: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
})));
