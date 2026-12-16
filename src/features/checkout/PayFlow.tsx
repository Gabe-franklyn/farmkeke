// M-43 Payment method, M-44 Payment in progress, M-45 Payment failed, M-46
// Awaiting payment confirmation. Used for a pickup checkout (by its id) and
// for a delivery bill (by its pay token, from the order or the bill's link,
// which works for whoever has it, e.g. someone paying for a family member).
// - Live: payments/checkout.start opens a Paystack transaction, shown in an
//   in-app browser. Paystack's return page sends the shopper back to
//   farmkeke://checkout/pay/<id>?reference=… (a bill: farmkeke://pay/<token>),
//   which closes the browser. While the page is open the app also checks
//   with Paystack every few seconds, and closes the page itself once the
//   payment lands, in case the browser won't hand the link back.
// - Test: "Pay now (test)" calls payments/checkout.markPaidTest.
// The checkout query is live, so a webhook marking it paid moves the screen
// on by itself; `verify` asks Paystack directly while we wait.
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useAction, useConvexAuth, useMutation, useQuery } from "convex/react";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Clock, Refresh, Warning, type IconComponent } from "@/components/icons";
import { Action, Eyebrow, T, TopBar } from "@/components/design/primitives";
import { StateScreen } from "@/components/design/StateScreen";
import { DArrow, DCard, DCheck, DClock, DInfo, DLock, DPhone, DStore } from "@/components/icons/design";
import { Button, Notice, ScreenHeader, Skeleton, StatusScreen, Text } from "@/components/ui";
import { useCheckoutDraft } from "@/features/checkout/draft";
import { paySession } from "@/features/checkout/paySession";
import { dayTime } from "@/features/orders/format";
import { useEnsureIdentity } from "@/lib/session";
import { errorCode } from "@/lib/errors";
import { formatNaira } from "@/lib/money";
import { showToast } from "@/store/toast";
import { borders, colors, radii, spacing } from "@/theme/tokens";
import { fonts } from "@/theme/typography";
import { themed, useTheme } from "@/theme/theme";

type Method = "card" | "bank_transfer" | "ussd";
type Phase = "auto" | "choose" | "confirming" | "awaiting";

const METHODS: { id: Method; label: string; short: string; body: string; icon: IconComponent }[] = [
  { id: "card", label: "Card", short: "Card", body: "Pay with your debit or credit card through Paystack. You can also use a bank transfer or dial USSD from your registered phone.", icon: DCard },
  { id: "bank_transfer", label: "Bank transfer", short: "Transfer", body: "Paystack gives you an account number. Confirmed automatically, usually within minutes.", icon: DStore },
  { id: "ussd", label: "USSD", short: "USSD", body: "Dial a code from the phone number linked to your bank account.", icon: DPhone },
];

type Props = {
  /** A checkout the viewer placed (pickup), or the one behind a bill they own. */
  checkoutId?: string;
  /** A delivery bill's pay token. */
  payToken?: string;
  /** Back from Paystack with ?reference= */
  returned?: boolean;
};

export function PayFlow({ checkoutId: fromRoute, payToken, returned = false }: Props) {
  const { c } = useTheme();
  const { isLoading: authLoading } = useConvexAuth();
  const owned = useQuery(api.payments.checkout.get, authLoading || payToken || !fromRoute ? "skip" : { checkoutId: fromRoute });
  const billed = useQuery(api.payments.checkout.bill, authLoading || !payToken ? "skip" : { token: payToken });
  const checkout = payToken ? billed : owned;
  const isBill = !!payToken;
  const checkoutIdStr = checkout?._id ?? fromRoute ?? "";
  const id = checkoutIdStr as Id<"checkouts">;
  const ensureIdentity = useEnsureIdentity();
  const start = useAction(api.payments.checkout.start);
  const verify = useAction(api.payments.checkout.verify);
  const markPaidTest = useMutation(api.payments.checkout.markPaidTest);
  const draftCheckoutId = useCheckoutDraft((s) => s.checkoutId);
  const patchDraft = useCheckoutDraft((s) => s.patch);

  const [phase, setPhase] = useState<Phase>(returned ? "confirming" : "auto");
  const [method, setMethod] = useState<Method>("card");
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const config = checkout?.payments;
  const paid = checkout?.status === "paid";
  // Someone else's bill: stay here and say thank you (their orders aren't ours to show)
  const paidElsewhere = paid && isBill && checkout?.isOwner === false;
  const firstOrder = checkout?.orders[0]?._id;
  // Paid while this screen was open, rather than opened on a bill paid before
  const sawUnpaid = useRef(false);
  if (checkout?.status === "awaiting_payment") sawUnpaid.current = true;
  useEffect(() => {
    if (!paid || paidElsewhere) return;
    if (isBill) {
      // A paid bill: back to the order it was for
      showToast({ message: sawUnpaid.current ? "Payment received" : "This bill is already paid" });
      if (firstOrder) router.replace({ pathname: "/order/[id]", params: { id: firstOrder } });
      else router.replace("/orders");
      return;
    }
    // Paid: the checkout steps are done with. Back to the tabs, then the confirmation on top.
    if (router.canDismiss()) router.dismissAll();
    router.push({ pathname: "/order-placed/[checkoutId]", params: { checkoutId: checkoutIdStr } });
  }, [paid, paidElsewhere, isBill, firstOrder, checkoutIdStr]);

  const check = useCallback(async () => {
    try {
      await verify({ checkoutId: id, payToken });
    } catch {
      // Offline or Paystack slow: the live query still updates on its own.
    }
  }, [verify, id, payToken]);

  // M-44: ask Paystack every few seconds; after 30s show M-46 instead.
  const awaitingPayment = checkout?.status === "awaiting_payment";
  useEffect(() => {
    if (phase !== "confirming" || !awaitingPayment) return;
    void check();
    const every = setInterval(() => void check(), 4000);
    const giveUp = setTimeout(() => setPhase("awaiting"), 30_000);
    return () => {
      clearInterval(every);
      clearTimeout(giveUp);
    };
  }, [phase, awaitingPayment, check]);

  const last = checkout?.lastAttempt ?? null;
  // Cancelled on Paystack's page: its return page says so, so no waiting for an answer
  const cancelled = last?.status === "abandoned";
  useEffect(() => {
    if (phase !== "confirming" || !cancelled) return;
    setPhase("auto");
    setNote("The payment wasn't finished. You haven't been charged.");
  }, [phase, cancelled]);
  const pendingTransfer = (last?.status === "opened" || last?.status === "started") && (last.method === "bank_transfer" || last.method === "ussd");
  const view: "choose" | "confirming" | "awaiting" | "failed" =
    phase === "choose"
      ? "choose"
      : last?.status === "failed" && phase !== "auto"
        ? "failed"
        : phase === "confirming"
          ? "confirming"
          : phase === "awaiting" || (phase === "auto" && pendingTransfer)
            ? "awaiting"
            : last?.status === "failed"
              ? "failed"
              : "choose";

  // M-46: keep checking quietly.
  useEffect(() => {
    if (view !== "awaiting" || !awaitingPayment) return;
    const every = setInterval(() => void check(), 15_000);
    return () => clearInterval(every);
  }, [view, awaitingPayment, check]);

  const expired = checkout != null && checkout.status !== "awaiting_payment" && checkout.status !== "paid";
  useEffect(() => {
    if (expired && draftCheckoutId === checkoutIdStr) patchDraft({ checkoutId: null });
  }, [expired, draftCheckoutId, checkoutIdStr, patchDraft]);

  const begin = async (m: Method) => {
    if (opening || !config) return;
    setOpening(true);
    setError(null);
    setNote(null);
    setMethod(m);
    try {
      // Paying from a bill's link on a phone that isn't signed in: a guest session to pay with
      if (isBill) await ensureIdentity();
      if (!config.live) {
        await markPaidTest({ checkoutId: id, payToken });
        return;
      }
      const r = await start({ checkoutId: id, method: m, returnTo: Platform.OS === "web" ? "web" : "app", payToken });
      if (Platform.OS === "web") {
        // The browser preview: Paystack opens in a new tab, and this screen waits for the answer.
        await WebBrowser.openBrowserAsync(r.authorizationUrl);
        setPhase("confirming");
        return;
      }
      // Where Paystack's return page sends the shopper: the screen this payment started on
      const returnLink = payToken ? `farmkeke://pay/${encodeURIComponent(payToken)}` : `farmkeke://checkout/pay/${encodeURIComponent(checkoutIdStr)}`;
      const end = paySession.begin();
      // While Paystack is showing: once the payment lands, close the page ourselves
      let landed = false;
      const watch = setInterval(() => {
        verify({ checkoutId: id, payToken, open: true }).then(
          (v) => {
            if (!v.paid || landed) return;
            landed = true;
            try {
              WebBrowser.dismissAuthSession();
            } catch {
              // Android can't close it from here; the screen behind has already moved on
            }
          },
          () => undefined,
        );
      }, 5000);
      let result: WebBrowser.WebBrowserAuthSessionResult;
      try {
        result = await WebBrowser.openAuthSessionAsync(r.authorizationUrl, returnLink, {
          // iOS: no "wants to use paystack.co to sign in" prompt; a payment needs no shared cookies
          preferEphemeralSession: true,
          // Android: the page opens over the app, so the link back closes it
          createTask: false,
          showTitle: true,
          toolbarColor: colors.white,
          controlsColor: colors.forest,
        });
      } finally {
        clearInterval(watch);
        end();
      }
      if (result.type === "success" || landed) {
        setPhase("confirming");
        return;
      }
      // Closed before Paystack sent them back: it may still have gone through
      const now = await verify({ checkoutId: id, payToken }).catch(() => null);
      if (now?.paid) return;
      if (m === "card") {
        // Back to choosing; a declined card shows M-45 with Paystack's reason
        setPhase("auto");
        setNote("The payment wasn't finished. You haven't been charged.");
      } else {
        // A transfer or USSD may already be on its way
        setPhase("awaiting");
      }
    } catch (e) {
      const code = errorCode(e);
      setError(
        code === "RATE_LIMITED"
          ? "Too many payment attempts. Wait a few minutes, then try again."
          : code === "CHECKOUT_EXPIRED" || code === "NOT_PAYABLE"
            ? isBill
              ? "This bill has expired, so the order was cancelled. You weren't charged."
              : "This checkout has expired. Go back to your cart to start again."
            : code === "ALREADY_PAID"
              ? "This has already been paid."
            : code === "FARM_NOT_READY"
              ? "A farm in this order isn't set up to receive payments yet. Try again in a few minutes. You haven't been charged."
            : code === "PAYMENTS_NOT_LIVE"
              ? "Card and bank payments aren't switched on yet. Please try again later."
            : code === "PAYMENT_START_FAILED"
              ? "Paystack couldn't open the payment just now. Try again in a minute, or choose another way to pay. You haven't been charged."
            : "We couldn't open the payment. Check your connection and try again. You haven't been charged.",
      );
    } finally {
      setOpening(false);
    }
  };

  if (checkout === undefined) {
    return (
      <SafeAreaView style={styles.screen}>
        <ScreenHeader title="Payment" />
        <View style={styles.body}>
          <Skeleton height={120} radius={radii.lg} />
          <Skeleton height={240} radius={radii.lg} />
        </View>
      </SafeAreaView>
    );
  }

  if (checkout === null) {
    return (
      <StateScreen
        art="104"
        icon={DInfo}
        tone="warm"
        eyebrow={isBill ? "Your bill" : "Payment"}
        title={isBill ? "Bill not found" : "Payment not found"}
        message={isBill ? "This link may be incomplete. Open the original link from your text or email." : "It may have been started on another phone or account."}
        onBack={() => router.replace(isBill ? "/orders" : "/cart")}
        action={{ label: isBill ? "Go to my orders" : "Back to my cart", onPress: () => router.replace(isBill ? "/orders" : "/cart") }}
      />
    );
  }

  if (checkout.status === "awaiting_bill") {
    return (
      <StatusScreen
        icon={Clock}
        tone="pending"
        title="Your bill isn't ready yet"
        message="The farm accepted the order and we're arranging a rider. We'll send the bill by email, text and in the app, with 12 hours to pay."
        actions={<Button label="Go to my orders" variant="dark" size="large" pill fullWidth onPress={() => router.replace("/orders")} />}
      />
    );
  }

  if (expired) {
    return (
      <StatusScreen
        icon={Clock}
        tone="pending"
        title={isBill ? "This bill has expired" : "This payment has expired"}
        message={
          isBill
            ? "The bill wasn't paid in time, so the order was cancelled and you weren't charged. You can order again from the farm."
            : "We hold stock for an hour while you pay. Your cart is still here, so you can check out again."
        }
        actions={<Button label={isBill ? "Go to my orders" : "Back to my cart"} variant="dark" size="large" pill fullWidth onPress={() => router.replace(isBill ? "/orders" : "/cart")} />}
      />
    );
  }

  if (paidElsewhere) {
    return (
      <StatusScreen
        icon={DCheck}
        title="Bill paid. Thank you"
        message={`${formatNaira(checkout.totalKobo)} is paid. ${checkout.contact.name || "The shopper"} will hear when the order is on its way.`}
        actions={<Button label="Shop on Farmkeke" variant="dark" size="large" pill fullWidth onPress={() => router.replace("/home")} />}
      />
    );
  }

  // M-44
  if (view === "confirming" || paid) {
    return (
      <SafeAreaView style={[styles.screen, styles.center]}>
        <View style={styles.spinnerRing}>
          <ActivityIndicator size="large" color={colors.forest} />
        </View>
        <Text variant="displaySmall" align="center" accessibilityRole="header">
          Confirming your payment
        </Text>
        <Text variant="body" color={colors.inkSoft} align="center" style={styles.centerCopy}>
          This usually takes a few seconds. Please don't close the app.
        </Text>
        <Text variant="small" align="center">
          {formatNaira(checkout.totalKobo)} · {checkout.reference}
        </Text>
      </SafeAreaView>
    );
  }

  // M-45
  if (view === "failed") {
    return (
      <StateScreen
        art="105"
        icon={DCard}
        tone="warm"
        eyebrow="Payment"
        title="Payment failed"
        message={`${last?.reason ? `${last.reason}. ` : ""}You haven’t been charged. Try again or choose a different method.`}
        onBack={() => setPhase("choose")}
        action={{
          label: `Try again with ${METHODS.find((x) => x.id === (last?.method ?? method))?.label.toLowerCase() ?? "card"}`,
          loading: opening,
          onPress: () => void begin((last?.method as Method) ?? method),
        }}
        link={{
          label: "Change payment method",
          onPress: () => {
            setNote(null);
            setPhase("choose");
          },
        }}
      />
    );
  }

  // M-46
  if (view === "awaiting") {
    return (
      <StatusScreen
        icon={Clock}
        tone="pending"
        title="Waiting for your bank"
        message="Transfers and USSD can take a few minutes to confirm. We'll move you on as soon as it lands. If you haven't sent it yet, you still can."
        actions={
          <>
            <Button label="Check again" icon={Refresh} variant="dark" size="large" pill fullWidth onPress={() => setPhase("confirming")} />
            <Button label="Choose another way to pay" variant="ghost" fullWidth onPress={() => setPhase("choose")} />
          </>
        }
      >
        <Text variant="small" align="center">
          {formatNaira(checkout.totalKobo)} · {checkout.reference}
        </Text>
      </StatusScreen>
    );
  }

  // M-43 (design 029): the amount due, the bill lines, the pay-by note, the payment method and the pay action
  const first = checkout.orders[0];
  const label = [first?.number, checkout.orders.length === 1 ? first?.farmName : `${checkout.orders.length} farms`].filter(Boolean).join("    /    ");
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.canvas }]}>
      <TopBar title={isBill ? "Your bill" : "Payment"} onBack={() => (router.canGoBack() ? router.back() : router.replace("/orders"))} />
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Eyebrow style={styles.eyebrow}>{label || checkout.reference}</Eyebrow>
        <View style={styles.amountRow}>
          <T size={47} weight={700} lh={51} ls={-3} numberOfLines={1} adjustsFontSizeToFit style={styles.amount}>
            {formatNaira(checkout.totalKobo)}
          </T>
          <T size={15} weight={600} lh={20} color="secondary" style={styles.due}>
            Total due
          </T>
        </View>
        {!checkout.isOwner && isBill ? (
          <T size={14} lh={19} color="secondary" style={styles.forWhom}>
            {`Bill for ${checkout.contact.name || "a Farmkeke"}’s order`}
          </T>
        ) : null}

        <View style={[styles.receipt, { backgroundColor: c.soft }]}>
          <View style={styles.receiptRow}>
            <T size={14} lh={19} color="secondary" style={styles.flex}>
              Products
            </T>
            <T size={15} weight={600} lh={20}>
              {formatNaira(checkout.itemsTotalKobo)}
            </T>
          </View>
          <View style={[styles.receiptRule, { backgroundColor: c.rule }]} />
          <View style={styles.receiptRow}>
            <T size={14} lh={19} color="secondary" style={styles.flex}>
              Delivery
            </T>
            <T size={15} weight={600} lh={20}>
              {formatNaira(checkout.deliveryFeeKobo)}
            </T>
          </View>
        </View>
        {checkout.payBy ? (
          <View style={[styles.guidance, { backgroundColor: c.warning }]}>
            <DClock size={19} color={c.gold} />
            <T size={14} lh={19} color="gold" style={styles.flex}>
              {`Pay by ${dayTime(checkout.payBy)} to keep your order.`}
            </T>
          </View>
        ) : null}

        {config?.live ? (
          <>
            <T size={20} weight={700} lh={26} ls={-3} accessibilityRole="header" style={styles.methodTitle}>
              Payment method
            </T>
            <View style={styles.methods} accessibilityRole="radiogroup">
              {METHODS.map((m) => {
                const on = m.id === method;
                return (
                  <Pressable
                    key={m.id}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    accessibilityLabel={m.label}
                    onPress={() => setMethod(m.id)}
                    style={[styles.method, { backgroundColor: on ? c.selection : c.soft, borderColor: on ? c.accent : "transparent" }]}
                  >
                    <View style={styles.methodTop}>
                      <m.icon size={25} color={c.accent} />
                      {on ? (
                        <View style={[styles.check, { backgroundColor: c.action }]}>
                          <DCheck size={16} color={c.onAction} strokeWidth={2.2} />
                        </View>
                      ) : null}
                    </View>
                    <T size={16} weight={600} lh={21} numberOfLines={1} style={styles.methodLabel}>
                      {m.short}
                    </T>
                  </Pressable>
                );
              })}
            </View>
            <T size={14} lh={21} color="secondary" style={styles.methodBody}>
              {METHODS.find((m) => m.id === method)?.body}
            </T>
          </>
        ) : config?.testStep ? (
          <Notice tone="pending">Test mode: no real money moves. Tap Pay now (test) to mark this checkout paid.</Notice>
        ) : (
          <Notice tone="pending">Paying in the app isn't switched on yet. Your cart is saved; please try again a little later.</Notice>
        )}
        <View style={[styles.guidance, { backgroundColor: c.soft }]}>
          <DLock size={19} color={c.accent} />
          <T size={14} lh={21} style={styles.flex}>
            Paystack secures your payment. Confirm receipt to release funds to the grower.
          </T>
        </View>
        {error !== null ? <Notice tone="error">{error}</Notice> : note !== null ? <Notice tone="pending">{note}</Notice> : null}
      </ScrollView>
      <View style={styles.footer}>
        <Action
          label={config?.live ? `Pay ${formatNaira(checkout.totalKobo)}` : "Pay now (test)"}
          icon={DArrow}
          loading={opening}
          disabled={!config || (!config.live && !config.testStep)}
          onPress={() => void begin(method)}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = themed(() => (StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  center: { alignItems: "center", justifyContent: "center", paddingHorizontal: spacing.xxxl, gap: spacing.md },
  centerCopy: { maxWidth: 300 },
  spinnerRing: { width: 88, height: 88, borderRadius: 44, backgroundColor: colors.tint, alignItems: "center", justifyContent: "center", marginBottom: spacing.sm },
  flex: { flex: 1 },
  body: { paddingHorizontal: 20, paddingBottom: 24 },
  eyebrow: { marginTop: 33, marginLeft: 1 },
  amountRow: { marginTop: 16, flexDirection: "row", alignItems: "flex-end" },
  amount: { flex: 1, marginLeft: -3 },
  due: { marginBottom: 7 },
  forWhom: { marginTop: 4 },
  receipt: { marginTop: 18, borderRadius: 17, paddingHorizontal: 16 },
  receiptRow: { height: 50, flexDirection: "row", alignItems: "center" },
  receiptRule: { height: 1 },
  guidance: { marginTop: 14, borderRadius: 15, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 13 },
  methodTitle: { marginTop: 26 },
  methods: { marginTop: 16, flexDirection: "row", gap: 9 },
  method: { flex: 1, height: 109, borderRadius: 18, borderWidth: 1, padding: 15 },
  methodTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  check: { width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  methodLabel: { marginTop: "auto" },
  methodBody: { marginTop: 19, marginLeft: 1 },
  footer: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16, gap: 8 },
})));
