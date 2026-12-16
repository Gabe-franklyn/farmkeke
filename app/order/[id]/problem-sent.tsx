// M-68 Problem reported (035): the case number, and when the farm and
// Farmkeke will reply, under the illustrated header.
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useConvexAuth, useQuery } from "convex/react";
import { router, useLocalSearchParams } from "expo-router";
import { Receipt } from "@/components/design/order";
import { HeaderPage } from "@/components/design/Page";
import { Action, Link, T } from "@/components/design/primitives";
import { DArrow } from "@/components/icons/design";
import { dayTime } from "@/features/orders/format";
import { useOrder } from "@/features/orders/useOrder";
import { useScheme } from "@/theme/theme";

export default function ProblemSent() {
  useScheme();
  const { id, number } = useLocalSearchParams<{ id: string; number?: string }>();
  const { isLoading } = useConvexAuth();
  // Load through the order first: a bad link (not an order id) shows "not found" instead of failing
  const access = useOrder(id);
  const known = !isLoading && access.state === "ok" && !access.order.viewOnly;
  const found = useQuery(api.disputes.forOrder, known ? { orderId: id as Id<"orders"> } : "skip");
  const d = access.state === "loading" ? undefined : known ? found : null;
  const rows: [string, string][] = d
    ? [
        ["Case number", d.number],
        ["Order", `${d.orderNumber} · ${d.farmName}`],
        ["Problem", d.reasonLabel],
        ["Reply due", dayTime(d.farmReplyBy)],
        ["Decision by", dayTime(d.decideBy)],
      ]
    : number
      ? [["Case number", number]]
      : [];
  return (
    <HeaderPage
      art="035"
      navTitle="Resolution centre"
      title={"Report\nreceived"}
      onBack={() => router.replace({ pathname: "/order/[id]", params: { id } })}
      footer={
        <>
          <Action label="Follow this case" icon={DArrow} onPress={() => router.replace({ pathname: "/order/[id]/dispute", params: { id } })} />
          <Link label="Back to order" onPress={() => router.replace({ pathname: "/order/[id]", params: { id } })} style={{ alignSelf: "center", marginTop: 8 }} />
        </>
      }
    >
      <T size={15} lh={22} color="secondary" style={{ marginTop: 19, marginHorizontal: 20 }}>
        We'll review your report and update you by email and in the app. Farmkeke sends any refund due.
      </T>
      {rows.length > 0 ? <Receipt dense rows={rows.map(([label, value]) => ({ label, value }))} style={{ marginTop: 18, marginHorizontal: 20 }} /> : null}
    </HeaderPage>
  );
}
