// Log in as a farmer (057): phone number and 4-digit PIN, no text message,
// with Farmkeke's own PIN keypad.
// "Forgot PIN?" proves the phone with a texted code, then sets a new PIN.
import { router } from "expo-router";
import { useState } from "react";
import { Keyboard } from "react-native";
import { Field, Link, T } from "@/components/design/primitives";
import { DPhone } from "@/components/icons/design";
import { PinPad } from "@/components/premium";
import { useAfterFarmerSignIn } from "@/features/sell/afterSignIn";
import { SellShell, SellTitle } from "@/features/sell/SellShell";
import { phoneAuthMessage, usePhoneAuth } from "@/features/sell/usePhoneAuth";
import { validPhone } from "@/lib/phone";

export default function FarmerLogin() {
  const { login } = usePhoneAuth();
  const after = useAfterFarmerSignIn();
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [errors, setErrors] = useState<{ phone?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);

  const submit = async (value = pin) => {
    const local = validPhone(phone);
    if (local === null) {
      // Clear the PIN so typing it again submits once the number is fixed
      setPin("");
      return setErrors({ phone: "Enter a Nigerian mobile number, like 0803 123 4567." });
    }
    if (value.length !== 4 || busy) return;
    setBusy(true);
    setErrors({});
    try {
      await login(`0${local}`, value);
      await after();
    } catch (e) {
      setErrors({ form: phoneAuthMessage(e) });
      setPin("");
    } finally {
      setBusy(false);
    }
  };

  const forgot = () =>
    router.push({ pathname: "/sell/phone", params: { mode: "reset", ...(validPhone(phone) ? { phone: `0${validPhone(phone)}` } : {}) } });

  return (
    <SellShell title="Farmer access" right={<Link label="Forgot PIN?" onPress={forgot} />}>
      <SellTitle title="Farmer sign in" note="Use your mobile number and four-digit PIN." />
      <Field
        label="Mobile number"
        icon={DPhone}
        prefix="NG  +234"
        value={phone}
        onChangeText={(t) => {
          setPhone(t);
          setErrors({});
        }}
        error={errors.phone}
        placeholder="803 123 4567"
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        returnKeyType="done"
        accessibilityLabel="Mobile number"
      />
      <T size={14} weight={600} lh={19} color="secondary" align="center" style={{ marginTop: 10, marginBottom: 6 }}>
        {busy ? "Signing in…" : "Private PIN"}
      </T>
      <PinPad
        tone="design"
        value={pin}
        onChange={(v) => {
          Keyboard.dismiss();
          setPin(v);
          setErrors((e) => ({ ...e, form: undefined }));
        }}
        onFilled={(v) => void submit(v)}
        error={errors.form !== undefined}
        disabled={busy}
        label="PIN"
      />
      {errors.form ? (
        <T size={14} lh={19} color="danger" align="center" accessibilityLiveRegion="polite">
          {errors.form}
        </T>
      ) : null}
      <Link label="New to selling? Apply as a farmer" onPress={() => router.replace("/sell")} style={{ alignSelf: "center", marginTop: 16 }} />
    </SellShell>
  );
}
