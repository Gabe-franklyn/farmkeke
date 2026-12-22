"use client";

import { DeliveryCard, RiderAction, duty, useBalanceCheck, type Receipt } from "./RiderPayments";
import { api } from "@/convex/api";
import { useAction, useMutation, usePaginatedQuery, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Phone } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useStaff } from "@/components/admin/context";
import { CONFIRMED_VIA, ORDER_STATUS, PAYOUT_STATUS } from "@/components/admin/labels";
import { adminRoutes } from "@/components/admin/routes";
import {
  ConfirmDialog,
  DataTable,
  FilterTabs,
  Notice,
  PageHeader,
  Panel,
  ReasonDialog,
  StatusBadge,
  TableSkeleton,
  type Column,
} from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import { admin } from "@/convex/admin";
import { dateTime, naira, plural } from "@/lib/format";

type Queue = FunctionReturnType<typeof admin.payouts.queue>;
type ReadyFarm = Queue["ready"][number];
type HeldOrder = Queue["unconfirmed"][number];
type PayoutRow = FunctionReturnType<typeof admin.payouts.history>["page"][number];
type Side = "all" | "farm" | "rider";
type Show = "ready" | "unconfirmed" | "problems" | "sent";
const SHOWS: Show[] = ["ready", "unconfirmed", "problems", "sent"];
type Match = (names: string[], when: number) => boolean;

export function PayoutsView() {
  const me = useStaff();
  const params = useSearchParams();
  const initial = params.get("show") as Show | null;
  const [side, setSide] = useState<Side>("all");
  const [show, setShow] = useState<Show>(initial && SHOWS.includes(initial) ? initial : "ready");
  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const queue = useQuery(admin.payouts.queue, {});
  const riders = useQuery(admin.riderPayouts.queue, {});
  const canPay = me.can("payouts.release");
  const match: Match = (names, when) =>
    names.some((n) => n.toLowerCase().includes(search.trim().toLowerCase())) &&
    (!date || new Date(when + 3600000).toISOString().slice(0, 10) === date);
  if (!queue || !riders) return <TableSkeleton />;
  const groups =
    side === "farm" ? [] : riders.groups.map((g) => ({ ...g, orders: g.orders.filter((o) => match([g.name, o.number], o.date)) }));
  const stage = show === "ready" ? "Ready" : show === "unconfirmed" ? "Awaiting confirmation" : "Review";
  const visible = groups.map((g) => ({ ...g, orders: g.orders.filter((o) => o.stage === stage) })).filter((g) => g.orders.length);
  const farms =
    side === "rider"
      ? []
      : queue.ready.filter((f) => f.orders.some((o) => match([f.farmName, o.number], o.deliveredAt ?? o.paidAt ?? 0)));
  const filterFarm = (o: HeldOrder) => side !== "rider" && match([o.farmName, o.number], o.deliveredAt ?? o.paidAt ?? 0);
  const waiting = queue.unconfirmed.filter(filterFarm);
  const problems = [...queue.problems, ...queue.onHold].filter(filterFarm);
  const orders = riders.groups.flatMap((g) => g.orders);
  const held = orders.reduce((s, o) => s + o.fee, 0);
  const ready = orders.reduce((s, o) => s + (o.stage === "Ready" ? o.fee : 0), 0);
  const reserve = queue.heldKobo + held + riders.refunds + riders.inFlight;
  return (
    <>
      <PageHeader
        title="Payouts"
        description="Review confirmed orders and release funds to farms and riders. Each recipient pays their own transfer fee."
        back={{ href: adminRoutes.money, label: "Money" }}
      />
      <Balance
        reserve={reserve}
        incomplete={queue.capped || riders.capped}
        refunds={riders.refunds}
        held={queue.heldKobo}
        delivery={held}
      />
      <div className="mb-5 grid grid-cols-4 gap-3 m:grid-cols-2">
        <Stat label="Farm earnings ready" value={naira(queue.readyKobo)} />
        <Stat label="Confirmed delivery fees" value={naira(ready)} />
        <Stat label="Processing" value={naira(riders.processing)} />
        <Stat label="Failed or reversed" value={naira(riders.failed)} />
      </div>
      {message && (
        <div className="mb-4">
          <Notice tone="ok">{message}</Notice>
        </div>
      )}
      <FilterTabs
        label="Recipients"
        value={side}
        onChange={setSide}
        tabs={[
          { key: "all", label: "All payouts" },
          { key: "farm", label: "Farmers" },
          { key: "rider", label: "Riders" },
        ]}
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          type="search"
          aria-label="Find payouts"
          placeholder="Name, order or transfer reference"
          className="min-w-0 flex-1 rounded-xl border border-line bg-surface p-3 text-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <input
          type="date"
          aria-label="Delivery date or history creation date in Lagos"
          className="rounded-xl border border-line bg-surface p-3 text-sm"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>
      <FilterTabs
        label="Show"
        value={show}
        onChange={setShow}
        tabs={[
          { key: "ready", label: "Ready to pay" },
          { key: "unconfirmed", label: "Awaiting confirmation" },
          { key: "problems", label: "Review" },
          { key: "sent", label: "History & retries" },
        ]}
      />
      {show === "sent" ? (
        <History side={side} match={match} canPay={canPay} onDone={setMessage} />
      ) : (
        <div className="grid min-w-0 gap-4">
          {show === "ready" && farms.length > 0 && (
            <>
              {(search || date) && (
                <Notice tone="pend">Each matching farm includes all its ready orders. Check the full list before paying.</Notice>
              )}
              <ReadyList farms={farms} canPay={canPay} onDone={setMessage} />
            </>
          )}
          {show === "unconfirmed" && waiting.length > 0 && <Unconfirmed orders={waiting} canPay={canPay} onDone={setMessage} />}
          {show === "problems" && problems.length > 0 && <Problems orders={problems} />}
          {visible.map((g) => (
            <DeliveryCard key={g.riderId} group={g} canPay={canPay} onDone={setMessage} />
          ))}
          {!visible.length && !(show === "ready" ? farms : show === "unconfirmed" ? waiting : problems).length && (
            <Panel>No matching payouts in this view.</Panel>
          )}
        </div>
      )}
    </>
  );
}

function Balance({
  reserve,
  incomplete,
  refunds,
  held,
  delivery,
}: {
  reserve: number;
  incomplete: boolean;
  refunds: number;
  held: number;
  delivery: number;
}) {
  const read = useAction(api.payments.riderTransfers.balance);
  const [data, setData] = useState<{ amount: number | null; mode: string; at: number }>();
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    const run = () =>
      read({})
        .then((r) => {
          if (active) setData({ ...r, at: Date.now() });
        })
        .catch(() => {
          if (active) setData({ amount: null, mode: "unknown", at: Date.now() });
        });
    void run();
    const interval = setInterval(() => {
      if (!document.hidden) void run();
    }, 60000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [read]);
  return (
    <div className="mb-4 rounded-2xl bg-forest p-5 text-white">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-sm">Paystack balance · {data?.mode ?? "checking"}</div>
          <strong className="text-2xl">{!data ? "Checking…" : data.amount === null ? "Unavailable" : naira(data.amount)}</strong>
        </div>
        {data?.amount != null && !incomplete && (
          <div>
            <div className="text-sm">Estimate after reserves</div>
            <strong className="text-2xl">{naira(data.amount - reserve)}</strong>
          </div>
        )}
        <Button
          size="sm"
          variant="lime"
          loading={busy}
          onClick={async () => {
            setBusy(true);
            try {
              setData({ ...(await read({})), at: Date.now() });
            } catch {
              setData({ amount: null, mode: "unknown", at: Date.now() });
            } finally {
              setBusy(false);
            }
          }}
        >
          Refresh
        </Button>
      </div>
      <p className="mt-3 text-sm">
        Farms {naira(held)} · Riders {naira(delivery)} · Refunds {naira(refunds)} · Outstanding transfers{" "}
        {naira(reserve - held - delivery - refunds)}
      </p>
      <p className="mt-2 text-xs">
        {data && "Checked " + dateTime(data.at) + ". "}Unsettled collections are excluded. Reserves may include debits already
        processing. Check Paystack before withdrawing.
      </p>
      {incomplete && <p>Queue limit reached. Totals are partial, so the remaining balance estimate is hidden.</p>}
      {data && data.mode !== "live" && <p>Live balance unavailable. Check Paystack settings before paying.</p>}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card flex flex-col gap-1 p-5">
      <span className="font-display text-[24px] leading-8 font-extrabold text-ink">{value}</span>
      <span className="text-sm font-medium text-muted">{label}</span>
    </div>
  );
}

/** Ready to pay: one card per farm, one button per farm. */
function ReadyList({ farms, canPay, onDone }: { farms: ReadyFarm[]; canPay: boolean; onDone: (m: string) => void }) {
  const check = useBalanceCheck();
  const release = useMutation(admin.payouts.release);
  const [paying, setPaying] = useState<ReadyFarm | null>(null);
  if (farms.length === 0) {
    return (
      <Panel>
        <p className="p m-0 text-center text-muted">No confirmed orders waiting. Farms appear here once their orders are confirmed.</p>
      </Panel>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      {farms.map((f) => (
        <Panel
          key={f.farmId}
          title={"Farmer · " + f.farmName}
          description={`${f.bankName} ••${f.accountLast4} · ${f.accountName}`}
          actions={
            canPay ? (
              <Button size="sm" variant="lime" disabled={!f.canRelease} onClick={() => setPaying(f)}>
                Pay {naira(f.amountKobo)}
              </Button>
            ) : null
          }
          padded={false}
        >
          <div className="flex flex-wrap gap-x-6 gap-y-1 px-6 pt-1 pb-3 text-sm text-muted m:px-4">
            <span>
              {plural(f.orders.length, "order")}: <strong className="text-ink">{naira(f.grossKobo)}</strong>
            </span>
            {f.debtKobo > 0 ? <span>Owes for earlier refunds: −{naira(f.debtKobo)}</span> : null}
            {f.debtKobo < 0 ? <span>Credit: +{naira(-f.debtKobo)}</span> : null}
            <span>Paystack fee: −{naira(f.feeKobo)}</span>
            <span>
              Farm receives: <strong className="text-ink">{naira(f.amountKobo)}</strong>
            </span>
          </div>
          {!f.canRelease ? (
            <div className="px-6 pb-3 m:px-4">
              <Notice tone="pend">
                Nothing to send yet: what the farm owes, plus the fee, is more than these orders. It stays held until the farm has more
                confirmed orders.
              </Notice>
            </div>
          ) : null}
          {f.payoutInFlight ? (
            <div className="px-6 pb-3 m:px-4">
              <Notice tone="info">An earlier payout to this farm is still on its way. You can still pay these orders.</Notice>
            </div>
          ) : null}
          <DataTable
            caption={`${f.farmName}'s confirmed orders`}
            columns={orderColumns("ready")}
            rows={f.orders}
            rowKey={(o) => o.orderId}
            rowHref={(o) => adminRoutes.order(o.orderId)}
          />
        </Panel>
      ))}
      <ConfirmDialog
        open={paying !== null}
        onClose={() => setPaying(null)}
        title={paying ? `Pay ${paying.farmName} ${naira(paying.amountKobo)}` : ""}
        description={
          paying
            ? `One Paystack transfer to ${paying.bankName} ••${paying.accountLast4} (${paying.accountName}) for ${plural(paying.orders.length, "confirmed order")}. This can't be undone.`
            : undefined
        }
        confirmLabel="Pay the farm"
        variant="lime"
        onConfirm={async () => {
          if (!paying) return;
          await check(paying.amountKobo, paying.feeKobo);
          const r = await release({ farmId: paying.farmId, orderIds: paying.orders.map((o) => o.orderId) });
          onDone(
            `${r.reference}: ${naira(r.amountKobo)} is on its way to ${paying.farmName}. The status updates when Paystack confirms it.`,
          );
        }}
      >
        {paying ? (
          <dl className="m-0 grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 text-sm">
            <dt className="text-muted">Farm&apos;s share of {plural(paying.orders.length, "order")}</dt>
            <dd className="m-0 text-right">{naira(paying.grossKobo)}</dd>
            {paying.debtKobo > 0 ? (
              <>
                <dt className="text-muted">Owed for earlier refunds</dt>
                <dd className="m-0 text-right">−{naira(paying.debtKobo)}</dd>
              </>
            ) : null}
            {paying.debtKobo < 0 ? (
              <>
                <dt className="text-muted">Credit owed to the farm</dt>
                <dd className="m-0 text-right">+{naira(-paying.debtKobo)}</dd>
              </>
            ) : null}
            <dt className="text-muted">Paystack transfer fee</dt>
            <dd className="m-0 text-right">−{naira(paying.feeKobo)}</dd>
            {!!duty(paying.amountKobo) && (
              <>
                <dt>Additional stamp duty</dt>
                <dd>{naira(duty(paying.amountKobo))}</dd>
              </>
            )}
            <dt className="font-semibold">The farm receives</dt>
            <dd className="m-0 text-right font-semibold">{naira(paying.amountKobo)}</dd>
          </dl>
        ) : null}
      </ConfirmDialog>
    </div>
  );
}

function orderColumns(kind: "ready" | "unconfirmed" | "problems"): Column<HeldOrder | ReadyFarm["orders"][number]>[] {
  return [
    { key: "n", label: "Order", render: (o) => o.number },
    ...(kind !== "ready"
      ? [{ key: "farm", label: "Farm", render: (o: HeldOrder | ReadyFarm["orders"][number]) => ("farmName" in o ? o.farmName : "") }]
      : []),
    { key: "share", label: "Farm's share", render: (o) => <strong>{naira(o.shareKobo)}</strong> },
    {
      key: "shopper",
      label: "Shopper",
      render: (o) => (
        <span>
          {o.shopperName}
          {o.shopperPhone ? (
            <a
              href={`tel:${o.shopperPhone}`}
              className="flex items-center gap-1 text-xs text-muted underline-offset-2 hover:underline"
            >
              <Phone aria-hidden className="size-3" />
              {o.shopperPhone}
            </a>
          ) : null}
        </span>
      ),
    },
    kind === "ready"
      ? {
          key: "how",
          label: "Confirmed",
          className: "min-w-[180px]",
          render: (o) => (
            <span>
              {CONFIRMED_VIA[o.confirmedVia ?? ""] ?? "Confirmed"}
              {o.confirmedAt ? <span className="block text-xs text-subtle">{dateTime(o.confirmedAt)}</span> : null}
              {o.confirmNote ? <span className="block text-xs text-subtle">{o.confirmNote}</span> : null}
            </span>
          ),
        }
      : {
          key: "status",
          label: "Status",
          render: (o) => <StatusBadge map={ORDER_STATUS} status={o.status} />,
        },
    {
      key: "delivered",
      label: kind === "ready" ? "Delivered" : "Delivered or collected",
      render: (o) => (o.deliveredAt ? dateTime(o.deliveredAt) : "–"),
    },
  ];
}

/** Delivered, not confirmed: call the shopper, then confirm by phone (or remind them). */
function Unconfirmed({ orders, canPay, onDone }: { orders: HeldOrder[]; canPay: boolean; onDone: (m: string) => void }) {
  const confirm = useMutation(admin.payouts.confirmByPhone);
  const remind = useMutation(admin.payouts.remindShopper);
  const [confirming, setConfirming] = useState<HeldOrder | null>(null);
  const columns: Column<HeldOrder>[] = [
    ...(orderColumns("unconfirmed") as Column<HeldOrder>[]),
    ...(canPay
      ? [
          {
            key: "act",
            label: "Action",
            className: "min-w-[220px]",
            render: (o: HeldOrder) => (
              <span className="flex flex-wrap gap-2">
                <Button size="sm" variant="ghost" onClick={() => setConfirming(o)}>
                  Confirmed by phone
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    await remind({ orderId: o.orderId });
                    onDone(`Asked ${o.shopperName} to confirm order ${o.number}.`);
                  }}
                >
                  Remind shopper
                </Button>
              </span>
            ),
          },
        ]
      : []),
  ];
  return (
    <>
      <div className="mb-4">
        <Notice tone="info">
          These were delivered or collected, but the shopper hasn&apos;t confirmed. Call them to check everything arrived in good
          condition. If they report a problem instead, it moves to Problem reported.
        </Notice>
      </div>
      <Panel padded={false}>
        <DataTable
          caption="Delivered, not confirmed"
          columns={columns}
          rows={orders}
          rowKey={(o) => o.orderId}
          rowHref={(o) => adminRoutes.order(o.orderId)}
          empty="Every delivered order is confirmed."
        />
      </Panel>
      <ReasonDialog
        open={confirming !== null}
        onClose={() => setConfirming(null)}
        title={confirming ? `Confirm order ${confirming.number} by phone` : ""}
        description={
          confirming
            ? `Only after ${confirming.shopperName} told you on the phone that everything arrived in good condition. ${confirming.farmName}'s ${naira(confirming.shareKobo)} then becomes ready to pay.`
            : undefined
        }
        label="Note about the call"
        hint="Who you spoke to and what they said. Saved on the order and in the audit log."
        confirmLabel="Confirm"
        variant="lime"
        onConfirm={async (note) => {
          if (!confirming) return;
          await confirm({ orderId: confirming.orderId, note });
          onDone(`Order ${confirming.number} confirmed. It's now ready to pay.`);
        }}
      />
    </>
  );
}

function Problems({ orders }: { orders: HeldOrder[] }) {
  return (
    <>
      <div className="mb-4">
        <Notice tone="info">
          Money stays held while a problem is open. Decide it from Disputes: a refund comes out of the farm&apos;s held share, and
          whatever is left becomes ready to pay.
        </Notice>
      </div>
      <Panel padded={false}>
        <DataTable
          caption="Problem reported"
          columns={orderColumns("problems") as Column<HeldOrder>[]}
          rows={orders}
          rowKey={(o) => o.orderId}
          rowHref={(o) => adminRoutes.order(o.orderId)}
          empty="No problems reported on held orders."
        />
      </Panel>
    </>
  );
}

type Row = (PayoutRow & { kind: "farm" }) | (Receipt & { kind: "rider" });
function History({ side, match, canPay, onDone }: { side: Side; match: Match; canPay: boolean; onDone: (message: string) => void }) {
  const farms = usePaginatedQuery(admin.payouts.history, side === "rider" ? "skip" : {}, { initialNumItems: 30 });
  const riders = usePaginatedQuery(admin.riderPayouts.history, side === "farm" ? "skip" : {}, { initialNumItems: 30 });
  const [status, setStatus] = useState("all");
  const [retrying, setRetrying] = useState<PayoutRow | null>(null);
  const retry = useMutation(admin.payouts.retry);
  const reconcile = useAction(api.payments.riderTransfers.reconcile);
  const check = useBalanceCheck();
  const rows: Row[] = [
    ...farms.results.map((f) => ({ ...f, kind: "farm" as const })),
    ...riders.results.map((r) => ({ ...r, kind: "rider" as const })),
  ]
    .filter(
      (p) =>
        (status === "all" || status === p.status) &&
        match([p.reference, ...(p.kind === "farm" ? [p.farmName, ...p.orderNumbers] : [p.name, ...p.numbers])], p.createdAt),
    )
    .sort((a, b) => b.createdAt - a.createdAt);
  const columns: Column<Row>[] = [
    {
      key: "recipient",
      label: "Recipient",
      render: (p) => (
        <div>
          <strong>{p.kind === "farm" ? p.farmName : p.name}</strong>
          <div className="text-xs text-muted">
            {p.kind === "farm" ? "Farmer" : "Rider"} · {p.reference}
          </div>
          <div className="text-xs">{p.kind === "farm" ? p.bankName + " ••" + p.accountLast4 : p.bank}</div>
        </div>
      ),
    },
    {
      key: "amount",
      label: "Net payout",
      render: (p) => (
        <div>
          <strong>{naira(p.amountKobo)}</strong>
          <div className="text-xs text-muted">
            Gross {naira(p.grossKobo)} · Fee {naira(p.feeKobo)}
          </div>
          {p.kind === "farm" && !!p.debtKobo && <div>Debt adjustment {naira(p.debtKobo)}</div>}
          <div className="text-xs">{(p.kind === "farm" ? p.orderNumbers : p.numbers).join(", ")}</div>
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (p) => (
        <div>
          <StatusBadge map={{ ...PAYOUT_STATUS, reversed: ["b-err", "Reversed"] }} status={p.status} />
          {(p.kind === "rider" ? p.mode !== "live" : p.simulated) && " Test"}
          <div className="text-xs text-err">{p.kind === "rider" ? p.failure : p.failureReason}</div>
        </div>
      ),
    },
    {
      key: "time",
      label: "Recorded",
      render: (p) => (
        <div>
          {dateTime(p.sentAt ?? p.createdAt)}
          <div className="text-xs text-muted">{p.kind === "farm" ? p.releasedByName : p.staff}</div>
        </div>
      ),
    },
    {
      key: "action",
      label: "Action",
      render: (p) =>
        !canPay ? null : p.kind === "rider" ? (
          <RiderAction row={p} onDone={onDone} />
        ) : p.status === "failed" ? (
          <Button size="sm" variant="ghost" onClick={() => setRetrying(p)}>
            Retry
          </Button>
        ) : p.status === "pending" && !p.simulated ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={async () => {
              try {
                onDone(await reconcile({ reference: p.reference }));
              } catch {
                onDone("Check this transfer in Paystack before proceeding.");
              }
            }}
          >
            Check status
          </Button>
        ) : null,
    },
  ];
  return (
    <>
      <FilterTabs
        label="Transfer status"
        value={status}
        onChange={setStatus}
        tabs={[
          { key: "all", label: "All" },
          { key: "pending", label: "Processing" },
          { key: "sent", label: "Sent" },
          { key: "failed", label: "Failed" },
          { key: "reversed", label: "Reversed" },
        ]}
      />
      <Panel padded={false}>
        <DataTable
          caption="Payouts"
          columns={columns}
          rows={rows}
          rowKey={(p) => p._id}
          empty="No matching payouts in loaded history."
        />
      </Panel>
      {(farms.status === "CanLoadMore" || riders.status === "CanLoadMore") && (
        <Button
          variant="ghost"
          onClick={() => {
            if (farms.status === "CanLoadMore") farms.loadMore(30);
            if (riders.status === "CanLoadMore") riders.loadMore(30);
          }}
        >
          Load older transfers
        </Button>
      )}
      <ReasonDialog
        open={!!retrying}
        onClose={() => setRetrying(null)}
        title={retrying ? "Retry " + retrying.reference : ""}
        description={
          retrying &&
          `Confirm the original transfer failed in Paystack. Send ${naira(retrying.amountKobo)} to ${retrying.farmName} using the farm’s current account.`
        }
        confirmLabel="Send again"
        variant="lime"
        onConfirm={async (reason) => {
          if (!retrying) return;
          await check(retrying.amountKobo, retrying.feeKobo);
          await retry({ payoutId: retrying._id, reason });
          onDone("Transfer submitted. Check the status before taking further action.");
        }}
      />
    </>
  );
}
