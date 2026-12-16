import { Minus, Plus } from "@/components/icons";
import { Pressable, StyleSheet, View } from "react-native";
import { colors, radii, spacing } from "@/theme/tokens";
import { Text } from "./Text";
import { fonts } from "@/theme/typography";
import { themed, useScheme } from "@/theme/theme";

type Props = {
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
};

/** Pill stepper from the Product detail frame: light minus, dark plus. */
export function QuantityStepper({ value, min = 1, max = 999, onChange }: Props) {
  useScheme();
  const canDecrease = value > min;
  const canIncrease = value < max;
  return (
    <View
      style={styles.wrap}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Quantity"
      accessibilityValue={{ min, max, now: value }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === "increment" && canIncrease) onChange(value + 1);
        if (event.nativeEvent.actionName === "decrement" && canDecrease) onChange(value - 1);
      }}
    >
      <Pressable
        disabled={!canDecrease}
        hitSlop={6}
        onPress={() => onChange(value - 1)}
        style={[styles.button, styles.minus, !canDecrease && styles.disabled]}
      >
        <Minus size={20} color={colors.ink} strokeWidth={1.8} />
      </Pressable>
      <Text variant="bodyMedium" style={styles.value}>
        {String(value)}
      </Text>
      <Pressable
        disabled={!canIncrease}
        hitSlop={6}
        onPress={() => onChange(value + 1)}
        style={[styles.button, styles.plus, !canIncrease && styles.disabled]}
      >
        <Plus size={20} color={colors.ink} strokeWidth={1.8} />
      </Pressable>
    </View>
  );
}

// The redesign's stepper (020, 016): a soft 42pt pill, quiet minus and plus.
const styles = themed(() => (StyleSheet.create({
  wrap: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 42,
    width: 126,
    paddingHorizontal: 9,
    borderRadius: 21,
    backgroundColor: colors.surfaceSoft,
  },
  button: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  minus: {},
  plus: {},
  disabled: { opacity: 0.35 },
  value: { minWidth: 22, textAlign: "center", fontFamily: fonts.semibold, fontSize: 16, lineHeight: 21 },
})));
