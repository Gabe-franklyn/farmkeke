// Farmer sign-up, step 3: choose a 4-digit PIN (then confirm it) on
// Farmkeke's own keypad (060). Saving it
// signs the farmer in, with the code from step 2, and moves on to the
// application. Logging in later is the phone number and this PIN.
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Guidance, T } from "@/components/design/primitives";
import { DLock } from "@/components/icons/design";
import { PinPad } from "@/components/premium";
import { useAfterFarmerSignIn } from "@/features/sell/afterSignIn";
import { pendingCode } from "@/features/sell/pendingCode";
import { SellShell, SellTitle } from "@/features/sell/SellShell";
import { phoneAuthMessage, usePhoneAuth } from "@/features/sell/usePhoneAuth";
import { errorCode } from "@/lib/errors";
import { showToast } from "@/store/toast";

export default function PinStep() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const { verify } = usePhoneAuth();
  const after = useAfterFarmerSignIn();
  const [first, setFirst] = useState<string | null>(null);
  const [pin, setPinValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const confirming = first !== null;

  const next = async (value = pin) => {
    if (value.length !== 4 || busy) return;
    setError(null);
    if (!confirming) {
      setFirst(value);
      setPinValue("");
      return;
    }
    if (value !== first) {
      setError("Those PINs don't match. Choose your PIN again.");
      setFirst(null);
      setPinValue("");
      return;
    }
    const proved = pendingCode.get();
    if (proved === null) {
      // The page was reloaded since the code: prove the number again
      showToast({ message: "Confirm your number again", tone: "info" });
      router.replace({ pathname: "/sell/phone", params: mode === "reset" ? { mode: "reset" } : {} });
      return;
    }
    setBusy(true);
    try {
      await verify(proved.phone, proved.code, value);
      pendingCode.set(null);
      showToast({ message: mode === "reset" ? "New PIN saved" : "PIN saved" });
      await after();
    } catch (e) {
      const code = errorCode(e);
      if (code === "CODE_EXPIRED" || code === "TOO_MANY_ATTEMPTS" || code === "INVALID_CODE") {
        // The code ran out while choosing the PIN: back for a new one
        pendingCode.set(null);
        showToast({ message: "That code has expired. We'll send a new one.", tone: "info" });
        router.replace({ pathname: "/sell/phone", params: mode === "reset" ? { mode: "reset" } : {} });
        return;
      }
      setError(phoneAuthMessage(e));
      setFirst(null);
      setPinValue("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SellShell
      step={mode === "reset" ? undefined : { current: 1, progress: confirming ? 1 : 0.85 }}
      title={mode === "reset" ? "Forgot PIN" : undefined}
      onBack={confirming ? () => { setFirst(null); setPinValue(""); } : undefined}
    >
      <SellTitle
        title={confirming ? "Confirm your PIN" : mode === "reset" ? "Choose a new PIN" : "Create your PIN"}
        note={confirming ? "Enter the same four digits again." : "Choose four digits to use with your phone number when signing in."}
      />
      <T size={14} weight={600} lh={19} color="secondary" align="center" style={{ marginTop: 11, marginBottom: 6 }}>
        {busy ? "Saving your PIN…" : confirming ? "Confirm PIN" : "Private PIN"}
      </T>
      <PinPad
        tone="design"
        key={confirming ? "confirm" : "first"}
        value={pin}
        onChange={(v) => {
          setPinValue(v);
          setError(null);
        }}
        onFilled={(v) => void next(v)}
        error={error !== null}
        disabled={busy}
        label={confirming ? "Confirm PIN" : "PIN"}
      />
      {error ? (
        <T size={14} lh={19} color="danger" align="center" accessibilityLiveRegion="polite">
          {error}
        </T>
      ) : null}
      <Guidance icon={DLock}>Avoid easy PINs like 1234. Never share your PIN, even with Farmkeke.</Guidance>
    </SellShell>
  );
}
