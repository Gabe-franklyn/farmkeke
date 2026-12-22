"use client";

import { useAction, useQuery } from "convex/react";
import { useState } from "react";
import { admin } from "@/convex/admin";
import type { Id } from "@/convex/api";
import { Button } from "@/components/ui/Button";
import { TextField, SelectField } from "@/components/ui/Field";
import { FormError } from "@/components/admin/errors";

type Bank = { code: string; number: string; check?: Id<"riderBankChecks">; name?: string };
export function useRiderBank() {
  const [bank, setBank] = useState<Bank>({ code: "", number: "" });
  return {
    reset: () => setBank({ code: "", number: "" }),
    fields: <RiderBank bank={bank} setBank={setBank} />,
    checked: () => {
      if ((bank.code || bank.number) && !bank.check) throw new FormError("Verify the bank account before saving.");
      return bank.check;
    },
  };
}

function RiderBank({ bank, setBank }: { bank: Bank; setBank: (value: Bank) => void }) {
  const banks = useQuery(admin.riders.banks, {});
  const verify = useAction(admin.riderBank.verify);
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function check() {
    setBusy(true);
    setError("");
    try {
      const result = await verify({ bankCode: bank.code, accountNumber: bank.number });
      setBank({ ...bank, check: result.checkId, name: result.accountName });
    } catch {
      setError("Paystack could not verify this account. Check the bank and number and try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <fieldset disabled={busy} className="grid min-w-0 gap-3 rounded-2xl border border-line p-4">
      <legend className="px-1 font-bold">Payout account</legend>
      <p className="m-0 text-sm text-muted">Leave blank to skip bank changes. Only verified accounts can receive payouts.</p>
      <TextField label="Find a bank" value={search} onChange={(e) => setSearch(e.target.value)} />
      <SelectField label="Bank" value={bank.code} onChange={(e) => setBank({ code: e.target.value, number: bank.number })}>
        <option value="">Choose a bank</option>
        {banks
          ?.filter((b) => b.code === bank.code || b.name.toLowerCase().includes(search.trim().toLowerCase()))
          .map((b) => (
            <option key={b.code} value={b.code}>
              {b.name}
            </option>
          ))}
      </SelectField>
      <TextField
        label="Account number"
        inputMode="numeric"
        maxLength={10}
        value={bank.number}
        onChange={(e) => setBank({ code: bank.code, number: e.target.value.replace(/\D/g, "") })}
      />
      <Button
        type="button"
        size="sm"
        variant="ghost"
        loading={busy}
        disabled={!bank.code || bank.number.length !== 10}
        onClick={check}
      >
        Verify with Paystack
      </Button>
      {bank.name && (
        <p role="status" className="m-0 rounded-xl bg-tint p-3 text-sm text-forest">
          Verified · <strong>{bank.name}</strong>
          <br />
          Confirm this name before saving. Verification expires in 15 minutes.
        </p>
      )}
      {error && (
        <span role="alert" className="text-sm text-err">
          {error}
        </span>
      )}
    </fieldset>
  );
}
