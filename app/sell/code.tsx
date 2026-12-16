// Farmer sign-up, step 2: the 6-digit code texted to the phone. Once it
// checks out, the PIN step signs the farmer in with it and sets the PIN.
// Look: 059.
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Action, Guidance, Link, T } from "@/components/design/primitives";
import { DPhone } from "@/components/icons/design";
import { CodeBoxes } from "@/features/sell/CodeBoxes";
import { pendingCode } from "@/features/sell/pendingCode";
import { SellShell, SellTitle } from "@/features/sell/SellShell";
import { maskedPhone, phoneAuthMessage, usePhoneAuth } from "@/features/sell/usePhoneAuth";
import { showToast } from "@/store/toast";

const RESEND_AFTER = 30;

export default function CodeStep() {
  const { phone = "", mode } = useLocalSearchParams<{ phone?: string; mode?: string }>();
  const { send, check } = usePhoneAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(RESEND_AFTER);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const submit = async (value = code) => {
    if (value.length !== 6 || busy) return;
    setBusy(true);
    setError(null);
    try {
      await check(phone, value);
      pendingCode.set({ phone, code: value });
      router.replace({ pathname: "/sell/pin", params: { mode: mode === "reset" ? "reset" : "signup" } });
    } catch (e) {
      setError(phoneAuthMessage(e));
      setCode("");
    } finally {
      setBusy(false);
    }
  };

  const [calling, setCalling] = useState(false);
  const [called, setCalled] = useState(false);
  const resend = async (by: "sms" | "voice" = "sms") => {
    setError(null);
    if (by === "voice") setCalling(true);
    try {
      await send(phone, by);
      setWait(RESEND_AFTER);
      setCode("");
      setCalled(by === "voice");
      showToast({ message: by === "voice" ? "Calling you now. Answer to hear your code." : "New code sent" });
    } catch (e) {
      setError(phoneAuthMessage(e));
    } finally {
      setCalling(false);
    }
  };

  return (
    <SellShell
      step={mode === "reset" ? undefined : { current: 1, progress: 0.65 }}
      title={mode === "reset" ? "Forgot PIN" : undefined}
      footer={<Action label="Verify" loading={busy} disabled={code.length !== 6} onPress={() => void submit()} />}
    >
      <SellTitle title="Enter your code" note={called ? `We're calling ${maskedPhone(phone)} to read it out.` : `We sent a text to ${maskedPhone(phone)}.`} />
      <CodeBoxes length={6} value={code} onChange={(v) => { setCode(v); setError(null); }} onFilled={(v) => void submit(v)} error={error !== null} autoFocus label="Verification code" />
      {error ? (
        <T size={14} lh={19} color="danger" align="center" accessibilityLiveRegion="polite">
          {error}
        </T>
      ) : null}
      <Link label="Wrong number? Change it" onPress={() => router.back()} style={{ alignSelf: "center", marginTop: 14 }} />
      {wait > 0 ? (
        <T size={14} weight={600} lh={19} color="secondary" align="center" style={{ marginTop: 10 }}>
          {`Resend in 0:${String(wait).padStart(2, "0")}`}
        </T>
      ) : (
        <>
          <Link label="Resend code" onPress={() => void resend()} style={{ alignSelf: "center", marginTop: 10 }} />
          <Guidance icon={DPhone} style={{ marginTop: 10 }}>
            Didn't get the text? We'll call your phone and read the code out. It replaces the texted code.
          </Guidance>
          <Action label="Call me with the code" variant="soft" loading={calling} onPress={() => void resend("voice")} />
        </>
      )}
    </SellShell>
  );
}
