// Farmer sign-up, step 1: the phone number. A 6-digit code is texted to it.
// ?mode=reset is "Forgot PIN": the same code, then a new PIN. Look: 058.
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Action, Field, Guidance } from "@/components/design/primitives";
import { DArrow, DLock, DPhone } from "@/components/icons/design";
import { SellShell, SellTitle } from "@/features/sell/SellShell";
import { phoneAuthMessage, usePhoneAuth } from "@/features/sell/usePhoneAuth";
import { displayPhone, validPhone } from "@/lib/phone";

export default function PhoneStep() {
  const params = useLocalSearchParams<{ phone?: string; mode?: string }>();
  const reset = params.mode === "reset";
  const { send } = usePhoneAuth();
  const [phone, setPhone] = useState(params.phone ? displayPhone(params.phone).replace(/^0/, "") : "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const local = validPhone(phone);
    if (local === null) return setError("Enter a Nigerian mobile number, like 0803 123 4567.");
    setBusy(true);
    setError(null);
    try {
      await send(`0${local}`);
      router.push({ pathname: "/sell/code", params: { phone: `0${local}`, mode: reset ? "reset" : "signup" } });
    } catch (e) {
      setError(phoneAuthMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SellShell
      step={reset ? undefined : { current: 1, progress: 0.35 }}
      title={reset ? "Forgot PIN" : undefined}
      footer={<Action label="Send code" icon={DArrow} loading={busy} onPress={() => void submit()} />}
    >
      <SellTitle
        title={reset ? "Reset your PIN" : "Your mobile number"}
        note={reset ? "We'll text a code to your number, then you choose a new PIN." : "We'll text you a six-digit verification code. Use this number to sign in."}
      />
      <Field
        label="Mobile number"
        icon={DPhone}
        prefix="NG  +234"
        value={phone}
        onChangeText={(t) => {
          setPhone(t);
          setError(null);
        }}
        placeholder="803 123 4567"
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        returnKeyType="done"
        onSubmitEditing={() => void submit()}
        error={error}
        autoFocus
      />
      <Guidance icon={DLock}>Your number stays private. Farmkeke uses it to send order updates. Buyers never see it.</Guidance>
    </SellShell>
  );
}
