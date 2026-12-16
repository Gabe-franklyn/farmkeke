// F-62 Payout account: where the farm's money goes. The account is checked
// with the bank before it's saved (live payments), saving asks for the
// farmer's PIN (or password), and the farmer gets a text whenever it changes.
// Look: 093.
import { api } from "@convex/_generated/api";
import { BANKS } from "@convex/lib/banks";
import { useAction, useQuery } from "convex/react";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { OrderTicket } from "@/components/design/order";
import { Page } from "@/components/design/Page";
import { Action, Field, Guidance, PageHead, Spinner, T } from "@/components/design/primitives";
import { DAccount, DCard, DCheck, DLock } from "@/components/icons/design";
import { PinPad } from "@/components/premium";
import { BottomSheet, SelectField } from "@/components/ui";
import { errorCode, errorData, errorMessage } from "@/lib/errors";
import { showToast } from "@/store/toast";
import { useTheme } from "@/theme/theme";

const BANK_OPTIONS = BANKS.map((b) => ({ value: b.code, label: b.name }));

type Check = { state: "idle" } | { state: "checking" } | { state: "found"; name: string } | { state: "manual" } | { state: "error"; message: string };

export default function PayoutAccount() {
  const { c } = useTheme();
  const farm = useQuery(api.farms.mine);
  const resolve = useAction(api.payments.bank.resolveAccount);
  const save = useAction(api.payments.bank.savePayoutAccount);
  const login = useQuery(api.phoneAuth.mine);
  const usesPin = login?.hasPin === true;
  const [confirming, setConfirming] = useState(false);
  const [secret, setSecret] = useState("");
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [bankCode, setBankCode] = useState<string | undefined>();
  const [number, setNumber] = useState("");
  const [name, setName] = useState("");
  const [check, setCheck] = useState<Check>({ state: "idle" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = useRef(0);

  // Look the account up as soon as the bank and all 10 digits are in
  useEffect(() => {
    if (!bankCode || number.length !== 10) {
      setCheck({ state: "idle" });
      return;
    }
    const id = ++run.current;
    setCheck({ state: "checking" });
    resolve({ accountNumber: number, bankCode })
      .then((r) => {
        if (id !== run.current) return;
        setCheck(r.accountName ? { state: "found", name: r.accountName } : { state: "manual" });
      })
      .catch((e: unknown) => {
        if (id !== run.current) return;
        const c = errorCode(e);
        setCheck({ state: "error", message: c === "ACCOUNT_NOT_FOUND" ? "We couldn't find that account. Check the number and bank." : c === "INVALID_ACCOUNT_NUMBER" ? "Account numbers have 10 digits." : errorMessage(e) });
      });
  }, [bankCode, number, resolve]);

  const ready = bankCode !== undefined && number.length === 10 && (check.state === "found" || (check.state === "manual" && name.trim().length > 1));

  const submit = async (value = secret) => {
    if (!ready || !bankCode || busy || value.length === 0) return;
    setBusy(true);
    setConfirmError(null);
    try {
      const saved = await save({ accountNumber: number, bankCode, accountName: check.state === "manual" ? name.trim() : undefined, secret: value });
      setConfirming(false);
      showToast({ message: `Your earnings now go to ${saved.bankName} ••${saved.accountLast4}` });
      router.back();
    } catch (e) {
      const code = errorCode(e);
      setSecret("");
      if (code === "WRONG_PIN") {
        const left = errorData<{ attemptsLeft?: number }>(e).attemptsLeft;
        setConfirmError(left !== undefined ? `That PIN isn't right. ${left} ${left === 1 ? "try" : "tries"} left before it locks.` : errorMessage(e));
      } else if (code === "WRONG_PASSWORD" || code === "PIN_LOCKED" || code === "TOO_MANY_ATTEMPTS") {
        setConfirmError(errorMessage(e));
      } else {
        setConfirming(false);
        setError(errorMessage(e));
      }
    } finally {
      setBusy(false);
    }
  };

  const askToConfirm = () => {
    if (!ready) return;
    setError(null);
    setSecret("");
    setConfirmError(null);
    setConfirming(true);
  };

  return (
    <Page
      brand
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/farm"))}
      footer={
        <>
          {error ? (
            <T size={14} lh={19} color="danger">
              {error}
            </T>
          ) : null}
          <Action label="Save account" disabled={!ready} onPress={askToConfirm} />
        </>
      }
    >
      <PageHead title="Payout account" />
      <View style={{ marginTop: 26, marginHorizontal: 20, gap: 14 }}>
        {farm === undefined ? (
          <Spinner />
        ) : farm ? (
          <OrderTicket art="093" eyebrow="CURRENT ACCOUNT" title={farm.bankName} detail={`•••• ${farm.accountLast4} · ${farm.accountName}`} />
        ) : null}
        <SelectField label="Bank" icon={DCard} placeholder="Choose your bank" options={BANK_OPTIONS} value={bankCode} onChange={setBankCode} searchable />
        <Field
          label="Account number"
          icon={DCard}
          value={number}
          onChangeText={(t) => setNumber(t.replace(/\D/g, "").slice(0, 10))}
          keyboardType="number-pad"
          placeholder="10 digits"
          error={check.state === "error" ? check.message : undefined}
          helper={check.state === "found" ? check.name : check.state === "checking" ? "Checking with the bank…" : undefined}
          trailing={check.state === "checking" ? <Spinner /> : check.state === "found" ? <DCheck size={20} color={c.accent} /> : undefined}
        />
        {check.state === "manual" ? <Field label="Account name" icon={DAccount} value={name} onChangeText={setName} autoCapitalize="words" placeholder="As it appears at the bank" /> : null}
        <Guidance icon={DLock}>Only the finance team can see these details. We text you when the account changes.</Guidance>
      </View>

      <BottomSheet visible={confirming} onClose={() => setConfirming(false)} dismissible={!busy}>
        <View style={{ alignItems: "center", gap: 6, paddingTop: 4 }}>
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.selection, alignItems: "center", justifyContent: "center", marginBottom: 4 }}>
            <DLock size={20} color={c.accent} />
          </View>
          <T size={20} weight={700} lh={26} ls={-3} accessibilityRole="header">
            Confirm it's you
          </T>
          <T size={14} lh={19} color="secondary" align="center">
            {usesPin ? "Enter your 4-digit PIN to change where your money goes." : "Enter your password to change where your money goes."}
          </T>
        </View>
        {usesPin ? (
          // Farmkeke's own keypad: the phone's keyboard doesn't open for a hidden input inside a sheet on Android
          <PinPad tone="design" length={4} value={secret} onChange={(v) => { setSecret(v); setConfirmError(null); }} onFilled={(v) => void submit(v)} error={confirmError !== null} disabled={busy} label="PIN" />
        ) : (
          <Field label="Password" icon={DLock} password value={secret} onChangeText={(v) => { setSecret(v); setConfirmError(null); }} autoComplete="current-password" autoFocus error={confirmError ?? undefined} />
        )}
        {usesPin && confirmError ? (
          <T size={14} lh={19} color="danger" align="center" accessibilityLiveRegion="polite">
            {confirmError}
          </T>
        ) : null}
        <Action label="Confirm and save" loading={busy} disabled={usesPin ? secret.length !== 4 : secret.length === 0} onPress={() => void submit()} />
      </BottomSheet>
    </Page>
  );
}
