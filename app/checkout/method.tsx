// M-33 Delivery or pickup (designs 026 and 103). Home delivery is priced per order once the farm
// accepts (the shopper pays one bill then); pickup is at each farm and paid
// now. Items a farm only offers one way block the other.
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import type { IconComponent } from "@/components/icons";
import { Action, Link, T } from "@/components/design/primitives";
import { DArrow, DCheck, DPin, DTruck } from "@/components/icons/design";
import { Notice } from "@/components/ui";
import { CheckoutShell } from "@/features/checkout/CheckoutShell";
import { useCheckoutDraft } from "@/features/checkout/draft";
import { groupByFarm, useQuote } from "@/features/checkout/useQuote";
import { useTheme } from "@/theme/theme";

type Mode = "delivery" | "pickup";
type Blocker = { name: string; farmName: string };
const blockerText = (b: Blocker[]) => b.map((x) => `${x.name} (${x.farmName})`).join(", ");

export default function Method() {
  const { c } = useTheme();
  const saved = useCheckoutDraft((s) => s.fulfilment);
  const patch = useCheckoutDraft((s) => s.patch);
  const [mode, setMode] = useState<Mode>(saved ?? "delivery");
  const [error, setError] = useState<string | null>(null);
  const { quote, lines, area } = useQuote("delivery");
  const farms = groupByFarm(lines);
  const deliveryBlocked = quote?.deliveryBlockers ?? [];
  const pickupBlocked = quote?.pickupBlockers ?? [];

  const pick = (m: Mode) => {
    setMode(m);
    setError(null);
  };

  const next = () => {
    if (mode === "delivery" && deliveryBlocked.length > 0)
      return setError(`Home delivery isn't offered for ${blockerText(deliveryBlocked)}. Choose pickup, or remove it from your cart.`);
    if (mode === "pickup" && pickupBlocked.length > 0)
      return setError(`Pickup isn't offered for ${blockerText(pickupBlocked)}. Choose home delivery, or remove it from your cart.`);
    if (mode === "delivery" && !area) {
      setError("Choose your area first, so we know where to send the rider.");
      return router.push({ pathname: "/choose-area", params: { from: "checkout" } });
    }
    patch({ fulfilment: mode });
    router.push("/checkout/details");
  };

  const pickupWhere =
    (quote?.farms ?? [])
      .map((f) => (f.collectionArea ? `${f.farmName}, ${f.collectionArea}` : f.farmName))
      .join(" · ") || "At the farm";
  const steps =
    mode === "delivery"
      ? [
          ["The farm accepts", "We calculate the delivery fee."],
          ["Pay your bill", "Look for it in the app, by email or by text."],
          ["Meet your rider", "We deliver after you pay."],
        ]
      : [
          ["Pay now", "There’s no pickup fee."],
          ["Get your code", "We’ll send the address and four-digit code."],
          ["Collect at the farm", "Pick up your order within three days."],
        ];

  return (
    <CheckoutShell
      step={2}
      title="Delivery or pickup?"
      subtitle={farms.length > 1 ? `Your choice applies to all ${farms.length} farms in your cart.` : "Your choice applies to this entire order."}
      footer={<Action label="Continue" icon={DArrow} onPress={next} disabled={quote === undefined} />}
    >
      <View accessibilityRole="radiogroup" style={styles.options}>
        <Option
          icon={DTruck}
          on={mode === "delivery"}
          onPress={() => pick("delivery")}
          title="Home delivery"
          where={deliveryBlocked.length > 0 ? `Not for ${blockerText(deliveryBlocked)}` : area ? `${area.name}, ${area.state}` : "Choose your area"}
          blocked={deliveryBlocked.length > 0}
        />
        <Option
          icon={DPin}
          on={mode === "pickup"}
          onPress={() => pick("pickup")}
          title="Farm pickup"
          where={pickupBlocked.length > 0 ? `Not for ${blockerText(pickupBlocked)}` : pickupWhere}
          blocked={pickupBlocked.length > 0}
        />
      </View>
      <View style={styles.howRow}>
        <T size={20} weight={700} lh={26} ls={-3} accessibilityRole="header" style={styles.flex}>
          {mode === "delivery" ? "Home delivery" : "Farm pickup"}
        </T>
        {mode === "delivery" && (
          <Link label={area ? "Change area" : "Choose your area"} size={13} onPress={() => router.push({ pathname: "/choose-area", params: { from: "checkout" } })} />
        )}
      </View>
      <View style={styles.stages}>
        {steps.map(([title, note], i) => (
          <View key={title} style={styles.stage}>
            <View style={styles.stageMark}>
              <View style={[styles.stageDot, { backgroundColor: i === 0 ? c.action : c.soft }]}>
                <T size={12} weight={700} lh={16} color={i === 0 ? c.onAction : "secondary"}>
                  {String(i + 1)}
                </T>
              </View>
              {i < steps.length - 1 && <View style={[styles.stem, { backgroundColor: c.rule }]} />}
            </View>
            <View style={styles.flex}>
              <T size={16} weight={600} lh={21}>
                {title}
              </T>
              <T size={13} lh={17} color="secondary" style={styles.stageNote}>
                {note}
              </T>
            </View>
          </View>
        ))}
      </View>
      <View style={[styles.guidance, { backgroundColor: c.soft }]}>
        <DPin size={19} color={c.accent} />
        <T size={14} lh={21} style={styles.flex}>
          {mode === "delivery"
            ? "Prefer to collect? Pay now with no pickup fee and collect within three days using your code."
            : "For delivery, pay after the farm accepts. We’ll send your bill in the app, by email and by text."}
        </T>
      </View>
      {error !== null && <Notice tone="error">{error}</Notice>}
    </CheckoutShell>
  );
}

function Option({ icon: Icon, on, onPress, title, where, blocked }: { icon: IconComponent; on: boolean; onPress: () => void; title: string; where: string; blocked: boolean }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      accessibilityLabel={`${title}, ${where}`}
      onPress={onPress}
      style={[styles.option, { backgroundColor: on ? c.selection : c.soft, borderColor: on ? c.accent : "transparent" }]}
    >
      <View style={styles.optionTop}>
        <View style={[styles.optionIcon, { backgroundColor: on ? c.action : c.card }]}>
          <Icon size={23} color={on ? c.onAction : c.accent} />
        </View>
        {on ? (
          <View style={[styles.check, { backgroundColor: c.action }]}>
            <DCheck size={16} color={c.onAction} strokeWidth={2.2} />
          </View>
        ) : (
          <View style={[styles.radio, { borderColor: c.secondary }]} />
        )}
      </View>
      <T size={17} weight={700} lh={23} style={styles.optionTitle}>
        {title}
      </T>
      <T size={13} lh={17} color={blocked ? "danger" : "secondary"} numberOfLines={2} style={styles.optionWhere}>
        {where}
      </T>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  options: { flexDirection: "row", gap: 12 },
  option: { flex: 1, minHeight: 162, borderRadius: 22, borderWidth: 1, padding: 15, paddingTop: 16 },
  optionTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  optionIcon: { width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center" },
  check: { width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center", marginRight: 3 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, marginRight: 6, marginTop: 1 },
  optionTitle: { marginTop: 16 },
  optionWhere: { marginTop: 7 },
  howRow: { marginTop: 11, flexDirection: "row", alignItems: "center" },
  stages: { marginTop: 2 },
  stage: { flexDirection: "row", gap: 18, minHeight: 64 },
  stageMark: { width: 38, alignItems: "center", paddingTop: 1 },
  stageDot: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  stem: { width: 2, flex: 1, marginTop: 1 },
  stageNote: { marginTop: 2 },
  guidance: { marginTop: 0, borderRadius: 15, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 14 },
});
