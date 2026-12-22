"use client";

import { useAction, useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/convex/api";
import { admin } from "@/convex/admin";
import { naira, dateTime } from "@/lib/format";
import { FormError } from "@/components/admin/errors";
import { adminRoutes } from "@/components/admin/routes";
import { ConfirmDialog, Panel, ReasonDialog } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";

export type RiderGroup = FunctionReturnType<typeof admin.riderPayouts.queue>["groups"][number];
export type Receipt = FunctionReturnType<typeof admin.riderPayouts.history>["page"][number];
type Props = { canPay: boolean; onDone: (message: string) => void };

export function useBalanceCheck() {
  const fetchBalance = useAction(api.payments.riderTransfers.balance);
  return async (amount: number, fee: number) => {
    const { amount: balance } = await fetchBalance({});
    if (balance === null) throw new FormError("Could not check the available Paystack balance. Try again.");
    const required = amount + fee + duty(amount);
    if (balance < required)
      throw new FormError(
        `Paystack has ${naira(balance)} available. This payout needs ${naira(required)}. Wait for settlement or fund your balance.`,
      );
  };
}
export const duty = (amount: number) => (amount >= 1000000 ? 5000 : 0);

// Match the backend's net transfer bands. The server recalculates every quote.
function quote(gross: number) {
  for (const fee of [1000, 2500, 5000]) {
    const net = gross - fee;
    if (net > 0 && fee === (net <= 500000 ? 1000 : net <= 5000000 ? 2500 : 5000)) return { fee, net };
  }
  return null;
}

export function DeliveryCard({ group: g, canPay, onDone }: Props & { group: RiderGroup }) {
  const release = useMutation(admin.riderPayouts.release);
  const check = useBalanceCheck();
  const [excluded, setExcluded] = useState<string[]>([]);
  const [confirm, setConfirm] = useState<{ group: RiderGroup; gross: number; net: number; fee: number } | null>(null);
  const selected = g.orders.filter((o) => o.stage === "Ready" && !excluded.includes(o.orderId));
  const gross = selected.reduce((s, o) => s + o.fee, 0);
  const amounts = quote(gross);
  const ready = g.orders.filter((o) => o.stage === "Ready");
  return (
    <Panel
      title={g.name}
      description={
        g.verifiedAt
          ? `Rider · ${g.bankName} ••${g.last4} · ${g.accountName}`
          : "Rider · Check approval and verify bank details before paying."
      }
      actions={
        g.verifiedAt ? null : (
          <Link className="font-semibold text-forest" href={adminRoutes.rider(g.riderId)}>
            View rider
          </Link>
        )
      }
    >
      {ready.length > 1 && canPay && (
        <button
          type="button"
          className="mb-2 cursor-pointer text-sm font-semibold text-forest"
          onClick={() => setExcluded(selected.length ? ready.map((o) => o.orderId) : [])}
        >
          {selected.length ? "Clear selection" : "Select all"}
        </button>
      )}
      {g.orders.map((o) => (
        <label key={o.orderId} className="flex flex-wrap items-center gap-3 border-b border-line py-3 text-sm">
          {canPay && o.stage === "Ready" && (
            <input
              type="checkbox"
              className="size-4 accent-forest"
              checked={!excluded.includes(o.orderId)}
              onChange={(e) => setExcluded(e.target.checked ? excluded.filter((id) => id !== o.orderId) : [...excluded, o.orderId])}
            />
          )}
          <strong>{o.number}</strong>
          <span className="text-muted">{dateTime(o.date)}</span>
          <span className="ml-auto">{o.stage}</span>
          <strong>{naira(o.fee)}</strong>
        </label>
      ))}
      {ready.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
          <span>
            {selected.length} selected · {naira(gross)}
          </span>
          {amounts ? (
            <>
              <span>Transfer fee −{naira(amounts.fee)}</span>
              <strong>Rider receives {naira(amounts.net)}</strong>
            </>
          ) : (
            selected.length > 0 && <span>Combine this with another delivery or change your selection to cover the transfer fee.</span>
          )}
          {selected.length > 100 && <span>Choose up to 100 deliveries.</span>}
          {canPay && (
            <Button
              className="ml-auto"
              size="sm"
              variant="lime"
              disabled={!amounts || !g.verifiedAt || selected.length > 100}
              onClick={() => amounts && setConfirm({ group: { ...g, orders: selected }, gross, ...amounts })}
            >
              Release payout
            </Button>
          )}
        </div>
      )}
      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={"Pay " + g.name}
        confirmLabel="Confirm payout"
        variant="lime"
        onConfirm={async () => {
          if (!confirm) return;
          const { group, net, fee } = confirm;
          await check(net, fee);
          const reference = await release({
            riderId: group.riderId,
            verifiedAt: group.verifiedAt,
            orderIds: group.orders.map((o) => o.orderId),
            grossKobo: confirm.gross,
            netKobo: net,
          });
          onDone(reference + " submitted. Check History for the Paystack result.");
        }}
      >
        {confirm && (
          <div className="grid gap-3 text-sm">
            <div>
              Check that these deliveries have not already been paid outside Farmkeke. A confirmed bank transfer cannot be undone.
            </div>
            <strong>
              {confirm.group.accountName} · {confirm.group.bankName} ••{confirm.group.last4}
            </strong>
            <div>{confirm.group.orders.map((o) => o.number).join(", ")}</div>
            <div>
              Delivery earnings {naira(confirm.gross)} · Transfer fee −{naira(confirm.fee)}
            </div>
            <strong>Rider receives {naira(confirm.net)}</strong>
            {!!duty(confirm.net) && <div>Additional stamp duty {naira(duty(confirm.net))}</div>}
            <div>Total balance debit {naira(confirm.gross + duty(confirm.net))}</div>
          </div>
        )}
      </ConfirmDialog>
    </Panel>
  );
}

export function RiderAction({ row, onDone }: { row: Receipt; onDone: Props["onDone"] }) {
  const check = useBalanceCheck();
  const release = useMutation(admin.riderPayouts.release);
  const reconcile = useAction(api.payments.riderTransfers.reconcile);
  const [retry, setRetry] = useState<Receipt | null>(null);
  const [busy, setBusy] = useState(false);
  if (row.status === "pending")
    return (
      <Button
        size="sm"
        variant="ghost"
        loading={busy}
        onClick={async () => {
          setBusy(true);
          try {
            onDone(await reconcile({ reference: row.reference }));
          } catch {
            onDone("Could not check this transfer. Refresh the history before proceeding.");
          } finally {
            setBusy(false);
          }
        }}
      >
        Check status
      </Button>
    );
  if (row.status === "sent") return null;
  if (!row.verifiedAt) return <Link href={adminRoutes.rider(row.riderId)}>Check bank details</Link>;
  return (
    <>
      <Button size="sm" variant="ghost" onClick={() => setRetry(row)}>
        Retry
      </Button>
      <ReasonDialog
        open={!!retry}
        onClose={() => setRetry(null)}
        title={"Retry " + row.reference}
        description={
          retry &&
          `Check the earlier transfer in Paystack first. Send ${naira(retry.amountKobo)} to ${retry.destination}. Fee ${naira(retry.feeKobo)}. Total debit including duty ${naira(retry.grossKobo + duty(retry.amountKobo))}.`
        }
        confirmLabel="Send again"
        onConfirm={async (reason) => {
          if (!retry) return;
          await check(retry.amountKobo, retry.feeKobo);
          const ref = await release({
            retryId: retry._id,
            riderId: retry.riderId,
            orderIds: [],
            verifiedAt: retry.verifiedAt,
            grossKobo: retry.grossKobo,
            netKobo: retry.amountKobo,
            reason,
          });
          onDone(ref + " submitted. Check History for the result.");
        }}
      />
    </>
  );
}
