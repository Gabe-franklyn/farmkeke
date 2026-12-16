// M-62 Find my order: order number and phone (orders.consumer.find). On
// another phone the order opens view-only; on the phone that placed it, in full.
// Look: 039, under the illustrated header.
import { api } from "@convex/_generated/api";
import { useConvex } from "convex/react";
import { router } from "expo-router";
import { useRef, useState } from "react";
import type { TextInput } from "react-native";
import { HeaderPage } from "@/components/design/Page";
import { Action, Field, Guidance, T } from "@/components/design/primitives";
import { DArrow, DLock, DOrders, DPhone } from "@/components/icons/design";
import { useLookup } from "@/features/orders/useOrder";
import { validPhone } from "@/lib/phone";
import { useScheme } from "@/theme/theme";

type Errors = Partial<Record<"number" | "phone" | "form", string>>;

export default function FindOrder() {
  useScheme();
  const convex = useConvex();
  const remember = useLookup((s) => s.remember);
  const [number, setNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const phoneRef = useRef<TextInput>(null);

  const submit = async () => {
    const e: Errors = {};
    if (!number.trim()) e.number = "Enter your order number, e.g. FK-10234.";
    const local = validPhone(phone);
    if (!local) e.phone = "Enter the phone number you used when ordering, e.g. 0803 123 4567.";
    setErrors(e);
    if (e.number || e.phone) return;
    setBusy(true);
    try {
      const order = await convex.query(api.orders.consumer.find, { number: number.trim(), phone: `+234${local}` });
      if (!order) {
        setErrors({ form: "We couldn't find an order with that number and phone number. Check both and try again." });
        return;
      }
      remember({ orderId: order._id, number: order.number, phone: `+234${local}` });
      router.replace({ pathname: "/order/[id]", params: { id: order._id } });
    } catch {
      setErrors({ form: "We couldn't look that up. Check your connection and try again." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <HeaderPage
      art="039"
      navTitle="Guest checkout"
      title={"Find your\norder"}
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/home"))}
      footer={<Action label="Find order" icon={DArrow} loading={busy} onPress={() => void submit()} />}
    >
      <T size={15} lh={22} color="secondary" style={{ marginTop: 19, marginHorizontal: 20 }}>
        Use your order number and the phone you ordered with.
      </T>
      {errors.form ? (
        <T size={14} lh={19} color="danger" style={{ marginTop: 12, marginHorizontal: 20 }}>
          {errors.form}
        </T>
      ) : null}
      <Field
        label="Order number"
        icon={DOrders}
        placeholder="FK-10234"
        value={number}
        onChangeText={(t) => {
          setNumber(t.toUpperCase());
          setErrors({});
        }}
        error={errors.number}
        helper="Find this in your confirmation, text or email."
        autoCapitalize="characters"
        autoCorrect={false}
        returnKeyType="next"
        onSubmitEditing={() => phoneRef.current?.focus()}
        style={{ marginTop: 18, marginHorizontal: 20 }}
      />
      <Field
        ref={phoneRef}
        label="Phone number"
        icon={DPhone}
        placeholder="0803 123 4567"
        value={phone}
        onChangeText={(t) => {
          setPhone(t);
          setErrors({});
        }}
        error={errors.phone}
        keyboardType="phone-pad"
        returnKeyType="search"
        onSubmitEditing={() => void submit()}
        style={{ marginTop: 14, marginHorizontal: 20 }}
      />
      <Guidance icon={DLock} style={{ marginTop: 14, marginHorizontal: 20 }}>
        You can track on another phone. Only the phone that placed the order can pay or report a problem.
      </Guidance>
    </HeaderPage>
  );
}
