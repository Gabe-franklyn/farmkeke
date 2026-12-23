"use client";

// A-90 Text messages: every text and code call Farmkeke sent through Termii,
// newest first, and whether the network delivered it. "Sent" only means
// Termii accepted it; the delivery report (convex/texts.ts) says whether the
// phone got it. Sign-up codes are listed without the code.
import { useAction, useQuery, usePaginatedQuery } from "convex/react";
import { CheckCircle2, Clock3, Phone, RefreshCw, TriangleAlert, Wallet, XCircle, type LucideIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useStaff } from "@/components/admin/context";
import { DataTable, FilterTabs, LoadMore, Notice, PageHeader, Panel, TableSkeleton, type Column } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import { admin } from "@/convex/admin";
import { dateTime } from "@/lib/format";

type TextRow = {
  id: string;
  at: number;
  to: string;
  body: string;
  kind: "code" | "notification" | "test";
  channel: "sms" | "voice";
  sent: "recorded" | "sent" | "failed";
  delivery: "pending" | "delivered" | "failed" | null;
  deliveryStatus: string | null;
  deliveryAt: number | null;
  error: string | null;
};

const KIND: Record<TextRow["kind"], string> = { code: "Sign-up code", notification: "Order or account", test: "Test" };

const LOW_BALANCE_NGN = 1000;
const REFRESH_MS = 5 * 60_000;

function TermiiWallet() {
  const read = useAction(admin.texts.balance);
  const [result, setResult] = useState<Awaited<ReturnType<typeof read>> | null>(null);
  const [loading, setLoading] = useState(true);
  const pending = useRef(false);
  const refresh = useCallback(async () => {
    if (pending.current) return;
    pending.current = true;
    setLoading(true);
    try {
      setResult(await read({}));
    } catch {
      setResult({ status: "unavailable" });
    } finally {
      pending.current = false;
      setLoading(false);
    }
  }, [read]);

  useEffect(() => {
    const refreshVisible = () => {
      if (!document.hidden) void refresh();
    };
    const initial = window.setTimeout(refreshVisible, 0);
    const timer = window.setInterval(refreshVisible, REFRESH_MS);
    document.addEventListener("visibilitychange", refreshVisible);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refreshVisible);
    };
  }, [refresh]);

  const wallet = result?.status === "ok" ? result : null;
  const empty = wallet && wallet.balance <= 0;
  const low = wallet && wallet.currency === "NGN" && wallet.balance <= LOW_BALANCE_NGN;
  const amount = wallet ? new Intl.NumberFormat("en-NG", {
    style: "currency", currency: wallet.currency, minimumFractionDigits: 2,
  }).format(wallet.balance) : null;
  const error = result?.status === "unconfigured" ? "Termii is not configured. Ask a platform administrator to check the API key."
    : result?.status === "unauthorised" ? "Termii refused access. Check the API key and workspace."
    : "Couldn’t check the wallet. Refresh to try again.";

  return (
    <section aria-label="Termii balance" className="mb-5 flex flex-wrap items-center gap-4 rounded-[18px] bg-surface p-5 shadow-[inset_0_0_0_1px_var(--color-line)] m:gap-3 m:p-4">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span className="tile size-11 shrink-0 rounded-xl m:hidden"><Wallet aria-hidden className="size-5" /></span>
        <div aria-live="polite" aria-atomic="true">
          <h2 className="text-sm font-semibold text-muted">Termii balance</h2>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span className="font-display text-[26px] leading-8 font-extrabold text-ink tabular-nums m:text-[22px]">
              {amount ?? (loading ? "Checking…" : "Unavailable")}
            </span>
            {empty ? <span className="badge b-err">Out of credit</span> : low ? <span className="badge b-pend">Low balance</span> : null}
          </div>
          <p className="mt-1 text-xs text-subtle">
            {wallet ? `Checked ${dateTime(wallet.checkedAt)} WAT · Updates every 5 minutes while open` : loading ? "Reading your SMS wallet…" : error}
          </p>
          {empty || low ? <p className="mt-1 text-sm font-semibold text-err">Top up in Termii for verification codes and order updates.</p> : null}
        </div>
      </div>
      <Button variant="ghost" size="sm" loading={loading} onClick={refresh} icon={<RefreshCw aria-hidden className="size-4" />} className="m:w-full">
        Refresh balance
      </Button>
    </section>
  );
}

/** "+2348031234567" → "0803 123 4567" */
const local = (to: string) => {
  const d = to.replace(/\D/g, "");
  const n = d.startsWith("234") ? `0${d.slice(3)}` : d;
  return n.length === 11 ? `${n.slice(0, 4)} ${n.slice(4, 7)} ${n.slice(7)}` : to;
};

function Outcome({ t }: { t: TextRow }) {
  const [label, cls, Icon]: [string, string, LucideIcon] =
    t.sent === "recorded"
      ? ["Not sent (texts off)", "b-held", Clock3]
      : t.sent === "failed"
        ? ["Not sent", "b-err", XCircle]
        : t.delivery === "delivered"
          ? ["Delivered", "b-ok", CheckCircle2]
          : t.delivery === "failed"
            ? ["Not delivered", "b-err", TriangleAlert]
            : ["Waiting for the network", "b-pend", Clock3];
  return (
    <span className="flex flex-col gap-1">
      <span className={`badge ${cls} inline-flex w-fit items-center gap-1`}>
        <Icon aria-hidden className="size-3.5" strokeWidth={2.2} />
        {label}
      </span>
      {t.sent === "failed" && t.error ? <span className="text-xs text-subtle">{t.error}</span> : null}
      {t.sent === "sent" && t.deliveryStatus ? (
        <span className="text-xs text-subtle">
          Termii: {t.deliveryStatus}
          {t.deliveryAt ? ` · ${dateTime(t.deliveryAt)}` : ""}
        </span>
      ) : null}
    </span>
  );
}

const columns: Column<TextRow>[] = [
  { key: "at", label: "Sent", className: "whitespace-nowrap", render: (t) => dateTime(t.at) },
  {
    key: "to",
    label: "To",
    className: "whitespace-nowrap",
    render: (t) => (
      <span className="flex items-center gap-2">
        {t.channel === "voice" ? <Phone aria-label="Voice call" className="size-3.5 text-forest" strokeWidth={2.2} /> : null}
        {local(t.to)}
      </span>
    ),
  },
  { key: "kind", label: "What", className: "whitespace-nowrap", render: (t) => (t.channel === "voice" ? `${KIND[t.kind]} (call)` : KIND[t.kind]) },
  { key: "body", label: "Message", className: "min-w-[240px]", render: (t) => <span className="line-clamp-2 text-muted">{t.body}</span> },
  { key: "outcome", label: "Delivery", className: "min-w-[200px]", render: (t) => <Outcome t={t} /> },
];

export function TextsView() {
  const staff = useStaff();
  const [tab, setTab] = useState<"all" | "failed" | "pending" | "delivered">("all");
  const [since] = useState(() => Date.now() - 24 * 3_600_000);
  const summary = useQuery(admin.texts.summary, { since });
  const { results, status, loadMore } = usePaginatedQuery(admin.texts.list, tab === "all" ? {} : { delivery: tab }, { initialNumItems: 40 });
  const sentOut = summary ? summary.delivered + summary.failed + summary.pending : 0;

  return (
    <>
      <PageHeader
        title="Text messages"
        description="Every text and code call sent through Termii, and whether the network delivered it. Termii saying “sent” only means it accepted the text."
      />
      {staff.can("platform.manage") || staff.can("money.view") ? <TermiiWallet /> : null}
      <div className="mb-5 grid grid-cols-4 gap-3 m:grid-cols-2">
        <Stat label="Last 24 hours" value={summary?.total} note={summary ? `${summary.calls} code ${summary.calls === 1 ? "call" : "calls"}` : undefined} />
        <Stat label="Delivered" value={summary?.delivered} note={summary && sentOut > 0 ? `${Math.round((summary.delivered / sentOut) * 100)}% of those sent` : undefined} tone="ok" />
        <Stat label="Not delivered" value={summary ? summary.failed + summary.notSent : undefined} note={summary ? `${summary.notSent} refused by Termii` : undefined} tone="err" />
        <Stat label="Waiting for the network" value={summary?.pending} note="No delivery report yet" tone="pend" />
      </div>
      {summary && summary.pending > 0 && summary.delivered === 0 && summary.failed === 0 ? (
        <div className="mb-5">
          <Notice tone="pend">
            No delivery reports yet. In the Termii dashboard, set the delivery report webhook to this deployment&apos;s
            /termii/delivery address with your TERMII_WEBHOOK_KEY (see the launch checklist).
          </Notice>
        </div>
      ) : null}
      <FilterTabs
        label="Show"
        value={tab}
        onChange={setTab}
        tabs={[
          { key: "all", label: "All" },
          { key: "failed", label: "Not delivered" },
          { key: "pending", label: "Waiting" },
          { key: "delivered", label: "Delivered" },
        ]}
      />
      <Panel padded={false}>
        {status === "LoadingFirstPage" ? (
          <TableSkeleton />
        ) : (
          <DataTable caption="Text messages" columns={columns} rows={results as TextRow[]} rowKey={(t) => t.id} empty="No texts here." />
        )}
      </Panel>
      <LoadMore status={status} onMore={() => loadMore(40)} />
    </>
  );
}

function Stat({ label, value, note, tone }: { label: string; value: number | undefined; note?: string; tone?: "ok" | "err" | "pend" }) {
  const color = tone === "ok" ? "text-ok" : tone === "err" ? "text-err" : tone === "pend" ? "text-pend" : "text-ink";
  return (
    <div className="rounded-[18px] bg-surface p-4 shadow-[inset_0_0_0_1px_var(--color-line)]">
      <p className="text-xs font-semibold text-muted">{label}</p>
      <p className={`mt-1 font-display text-[24px] leading-8 font-extrabold ${color}`}>{value ?? "–"}</p>
      {note ? <p className="text-xs text-subtle">{note}</p> : null}
    </div>
  );
}
