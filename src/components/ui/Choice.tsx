import { Check } from "@/components/icons";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { borders, colors, radii, spacing } from "@/theme/tokens";
import { Text } from "./Text";
import { themed, useScheme } from "@/theme/theme";

/** Radio list row (M-06 areas, sort options). */
export function RadioRow({
  title,
  subtitle,
  selected,
  onPress,
  trailing,
}: {
  title: string;
  subtitle?: string;
  selected: boolean;
  onPress: () => void;
  trailing?: ReactNode;
}) {
  useScheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={[styles.radio, selected && styles.radioOn]}>{selected && <View style={styles.dot} />}</View>
      <View style={styles.copy}>
        <Text variant="bodyMedium">{title}</Text>
        {subtitle !== undefined && <Text variant="small">{subtitle}</Text>}
      </View>
      {trailing}
    </Pressable>
  );
}

/** Square checkbox with a label. */
export function Checkbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  useScheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      onPress={() => onChange(!checked)}
      style={styles.checkRow}
      hitSlop={6}
    >
      <View style={[styles.box, checked && styles.boxOn]}>
        {checked && <Check size={13} color={colors.onForestFill} strokeWidth={2.4} />}
      </View>
      <Text variant="body">{label}</Text>
    </Pressable>
  );
}

const styles = themed(() => (StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 4, minHeight: 58 },
  pressed: { opacity: 0.7 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.inkSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  radioOn: { borderColor: colors.forest, backgroundColor: colors.forest },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.onForestFill },
  copy: { flex: 1, gap: 2, paddingVertical: 10 },
  checkRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  box: {
    width: 19,
    height: 19,
    borderRadius: 9.5,
    borderWidth: 1.5,
    borderColor: colors.inkSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  boxOn: { backgroundColor: colors.forest, borderColor: colors.forest },
})));
