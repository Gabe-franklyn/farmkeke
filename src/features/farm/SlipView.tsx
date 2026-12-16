// F-49 Packing slip (074): what to pack for one order under its ticket. Each
// line can be ticked while packing; Share sends the slip as text.
import { api } from "@convex/_generated/api";
import type { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { router } from "expo-router";
import { Pressable, Share, View } from "react-native";
import { OrderTicket, Receipt } from "@/components/design/order";
import { Page } from "@/components/design/Page";
import { Action, PageHead, T } from "@/components/design/primitives";
import { DArrow, DCategories, DCheck } from "@/components/icons/design";
import { dayLabel, hm } from "@/features/orders/format";
import { formatNaira } from "@/lib/money";
import { useTheme } from "@/theme/theme";

export type Slip = NonNullable<FunctionReturnType<typeof api.orders.farmer.packingSlip>>;

function slipText(s: Slip): string {
  return [
    `${s.farmName} · Packing slip`,
    `Order ${s.number} for ${s.consumerFirstName}`,
    s.fulfilment === "delivery" ? `Delivery to ${s.area ?? "the buyer"}` : `Pickup${s.pickupPointName ? ` at ${s.pickupPointName}` : " at the farm"}`,
    "",
    ...s.items.map((i) => `[ ] ${i.quantity} ${i.unitLabel} · ${i.name}`),
    "",
    `Items total ${formatNaira(s.itemsTotalKobo)}`,
  ].join("\n");
}

export function SlipView({ slip: s }: { slip: Slip }) {
  const { c } = useTheme();
  const [packed, setPacked] = useState<number[]>([]);
  const units = s.items.reduce((n, i) => n + i.quantity, 0);
  const at = s.paidAt ?? s.placedAt;
  return (
    <Page
      brand
      onBack={() => router.back()}
      footer={<Action label="Share packing slip" icon={DArrow} onPress={() => void Share.share({ message: slipText(s) })} />}
    >
      <PageHead title="Packing slip" detail={`${s.farmName} · ${s.fulfilment === "delivery" ? "Delivery" : "Pickup"}`} />
      <OrderTicket
        art="074"
        eyebrow={`${dayLabel(at)}   /   ${hm(at)}`.toUpperCase()}
        title={s.number}
        detail={`${s.consumerFirstName || "Buyer"} · ${s.fulfilment === "delivery" ? (s.area ?? "Delivery") : (s.pickupPointName ?? "Pickup at your farm")}`}
        style={{ marginTop: 25, marginHorizontal: 20 }}
      />
      <View style={{ flexDirection: "row", alignItems: "center", marginTop: 26, marginHorizontal: 20 }}>
        <T size={20} weight={700} lh={26} ls={-3} style={{ flex: 1 }}>
          Packing checklist
        </T>
        <T size={14} weight={600} lh={19} color="accent">
          {packed.length === s.items.length ? "All packed" : `${packed.length} of ${s.items.length} packed`}
        </T>
      </View>
      <View style={{ marginTop: 12, marginHorizontal: 20 }}>
        {s.items.map((it, i) => {
          const on = packed.includes(i);
          return (
            <Pressable
              key={i}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`${it.name}, ${it.quantity} ${it.unitLabel}`}
              onPress={() => setPacked((p) => (on ? p.filter((x) => x !== i) : [...p, i]))}
              style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", minHeight: 74, opacity: pressed ? 0.7 : 1 })}
            >
              <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: on ? c.action : c.soft, alignItems: "center", justifyContent: "center" }}>
                {on ? <DCheck size={20} color={c.onAction} strokeWidth={2.2} /> : <DCategories size={20} color={c.accent} />}
              </View>
              <View style={{ flex: 1, marginLeft: 13, alignSelf: "stretch", flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: c.rule }}>
                <View style={{ flex: 1 }}>
                  <T size={16} weight={600} lh={21} color={on ? "secondary" : "text"} style={on ? { textDecorationLine: "line-through" } : undefined}>
                    {it.name}
                  </T>
                  <T size={13} lh={17} color="secondary" style={{ marginTop: 3 }}>
                    {`${it.quantity} ${it.unitLabel}`}
                  </T>
                </View>
                <T size={15} weight={600} lh={20}>
                  {formatNaira(it.lineTotalKobo)}
                </T>
              </View>
            </Pressable>
          );
        })}
      </View>
      <Receipt dense rows={[{ label: `${s.items.length} ${s.items.length === 1 ? "item" : "items"} · ${units} ${units === 1 ? "unit" : "units"}`, value: formatNaira(s.itemsTotalKobo) }]} style={{ marginTop: 6, marginHorizontal: 20 }} />
    </Page>
  );
}
