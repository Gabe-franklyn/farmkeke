// Money rows for farmer mode: one ledger line (F-61). Held payments (12 Dec
// 2026): Farmkeke pays the farm's confirmed orders to its bank in one
// transfer, less Paystack's transfer fee and any refunds the farm owes.
import { NavRow, T } from "@/components/design/primitives";
import { DCard, DDoc, DInfo, DOrders } from "@/components/icons/design";
import { dayMonth } from "@/features/orders/format";
import { formatNaira } from "@/lib/money";

export type Tx = { _id: string; at: number; kind?: string; direction: "in" | "fee" | "owed" | "recovered"; amountKobo: number; status: string; orderNumber: string; simulated?: boolean };

const TX = {
  in: { icon: DCard, title: "Paid to your bank", well: "selection", tone: "accent" },
  fee: { icon: DDoc, title: "Farmkeke fee", well: "soft", tone: "secondary" },
  owed: { icon: DInfo, title: "Refund you owe", well: "warning", tone: "gold" },
  recovered: { icon: DOrders, title: "Refund paid back", well: "soft", tone: "secondary" },
} as const;

export function TxRow({ t, last = false }: { t: Tx; last?: boolean }) {
  const m = TX[t.direction];
  // A negative "paid back" is a credit Farmkeke added to the farm's share
  const credit = t.direction === "recovered" && t.amountKobo < 0;
  const title = credit ? "Credit from Farmkeke" : t.kind === "transfer_fee" ? "Paystack transfer fee" : m.title;
  const sign = t.direction === "in" || credit ? "+" : "−";
  const amount = Math.abs(t.amountKobo);
  const subtitle = `${t.orderNumber ? `${t.orderNumber} · ` : ""}${dayMonth(t.at)}${t.status === "pending" ? " · Sending" : t.status === "failed" ? " · Failed" : ""}`;
  return (
    <NavRow
      icon={m.icon}
      well={m.well}
      iconColor={m.tone === "secondary" ? "text" : m.tone}
      title={title}
      subtitle={subtitle}
      last={last}
      right={
        <T size={15} weight={700} lh={20} color={t.direction === "in" || credit ? "accent" : m.tone === "gold" ? "gold" : "text"} accessibilityLabel={`${sign}${formatNaira(amount)}`}>
          {`${sign}${formatNaira(amount)}`}
        </T>
      }
    />
  );
}
