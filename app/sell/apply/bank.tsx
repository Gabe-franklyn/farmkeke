// Farmer sign-up: bank details. The account is looked up with the bank as
// soon as the 10 digits are in (live payments); when buyers confirm an order,
// the farm's earnings are paid here automatically. Look: 063.
import { api } from "@convex/_generated/api";
import { BANKS } from "@convex/lib/banks";
import { useAction, useMutation } from "convex/react";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { OrderTicket } from "@/components/design/order";
import { Action, Field, Guidance, Spinner, T } from "@/components/design/primitives";
import { DAccount, DArrow, DCard, DCheck, DLock } from "@/components/icons/design";
import { SelectField } from "@/components/ui";
import { useEditableApplication } from "@/features/farmer/useApplication";
import { SellShell, SellTitle } from "@/features/sell/SellShell";
import { errorCode, errorMessage } from "@/lib/errors";
import { useTheme } from "@/theme/theme";

const BANK_OPTIONS = BANKS.map((b) => ({ value: b.code, label: b.name }));
type Check = { state: "idle" } | { state: "checking" } | { state: "found"; name: string } | { state: "manual" } | { state: "error"; message: string };

export default function BankDetails() {
  const { c } = useTheme();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const app = useEditableApplication();
  const resolve = useAction(api.payments.bank.resolveAccount);
  const save = useMutation(api.farmerApplications.savePayout);
  const [bankCode, setBankCode] = useState<string | undefined>();
  const [number, setNumber] = useState("");
  const [name, setName] = useState("");
  const [check, setCheck] = useState<Check>({ state: "idle" });
  const bankName = BANKS.find((b) => b.code === bankCode)?.name;
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const run = useRef(0);
  const loaded = useRef<string | null>(null);

  const appId = app?._id;
  useEffect(() => {
    if (!app) return;
    setBankCode(app.bankCode);
    setNumber(app.accountNumber ?? "");
    setName(app.accountName ?? "");
    loaded.current = app.accountName ? `${app.bankCode}:${app.accountNumber}` : null;
    // Load once per application
  }, [appId]);

  useEffect(() => {
    if (!bankCode || number.length !== 10) return setCheck({ state: "idle" });
    // Already checked when it was saved
    if (loaded.current === `${bankCode}:${number}`) return setCheck({ state: "found", name });
    const id = ++run.current;
    setCheck({ state: "checking" });
    resolve({ accountNumber: number, bankCode })
      .then((r) => {
        if (id !== run.current) return;
        if (r.accountName) {
          setName(r.accountName);
          setCheck({ state: "found", name: r.accountName });
        } else setCheck({ state: "manual" });
      })
      .catch((e: unknown) => {
        if (id !== run.current) return;
        const c = errorCode(e);
        setCheck({ state: "error", message: c === "ACCOUNT_NOT_FOUND" ? "We couldn't find that account. Check the number and bank." : errorMessage(e) });
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `name` is shown, not watched
  }, [bankCode, number, resolve]);

  const submit = async () => {
    const problems: Record<string, string> = {};
    if (!bankCode) problems.bank = "Choose your bank.";
    if (number.length !== 10) problems.number = "Account numbers have 10 digits.";
    if (check.state === "manual" && name.trim().length < 2) problems.name = "Enter the name on the account.";
    if (check.state === "checking") problems.number = "Checking the account…";
    if (check.state === "error") problems.number = check.message;
    setErrors(problems);
    if (Object.keys(problems).length > 0) return;
    setBusy(true);
    try {
      await save({ bankCode, accountNumber: number, accountName: name.trim() });
      if (from === "review") router.back();
      else router.push("/sell/apply/review");
    } catch (e) {
      setErrors({ form: errorCode(e) === "INVALID_ACCOUNT_NUMBER" ? "Account numbers have 10 digits." : errorMessage(e) });
    } finally {
      setBusy(false);
    }
  };

  const shownName = check.state === "found" ? check.name : name;
  const detail =
    check.state === "found"
      ? `${bankName ?? ""} • ${shownName.toUpperCase()} • Verified`
      : check.state === "checking"
        ? "Checking with the bank…"
        : bankName
          ? `${bankName}${number.length < 10 ? " • enter the 10-digit number" : ""}`
          : "Select your bank to begin.";

  return (
    <SellShell
      step={{ current: 4, progress: check.state === "found" ? 0.9 : 0.4 }}
      footer={
        <Action
          label={from === "review" ? "Save changes" : "Next · Review"}
          icon={from === "review" ? undefined : DArrow}
          loading={busy || app === undefined}
          disabled={!bankCode || number.length !== 10 || check.state === "checking"}
          onPress={() => void submit()}
        />
      }
    >
      <SellTitle title="Where should we pay you?" note="Your share of confirmed orders goes to this account." />
      <OrderTicket
        art="063"
        eyebrow="PAYOUT ACCOUNT"
        title={number.length > 0 ? `${number.slice(0, 4)}  ${number.slice(4, 7)}  ${number.slice(7)}`.trim() : "••••  •••  •••"}
        detail={detail}
      />
      <SelectField label="Bank" icon={DCard} placeholder="Choose your bank" options={BANK_OPTIONS} value={bankCode} onChange={(v) => { setBankCode(v); setErrors({}); }} searchable error={errors.bank} />
      <Field
        label="Account number"
        icon={DCard}
        value={number}
        onChangeText={(t) => {
          setNumber(t.replace(/\D/g, "").slice(0, 10));
          setErrors({});
        }}
        keyboardType="number-pad"
        placeholder="10 digits"
        error={errors.number ?? (check.state === "error" ? check.message : undefined)}
        trailing={check.state === "checking" ? <Spinner /> : check.state === "found" ? <DCheck size={20} color={c.accent} /> : undefined}
      />
      {check.state === "manual" ? (
        <Field label="Account name" icon={DAccount} value={name} onChangeText={setName} autoCapitalize="words" placeholder="As it appears at the bank" error={errors.name} />
      ) : null}
      <Guidance icon={DLock}>Only the finance team can see these details. We text you when the account changes.</Guidance>
      {errors.form ? (
        <T size={14} lh={19} color="danger">
          {errors.form}
        </T>
      ) : null}
    </SellShell>
  );
}
