// A selectable chip (units, filters, quick tags, address labels): a soft pill,
// filled with the action colour when chosen.
import type { IconComponent } from "@/components/icons";
import { Pressable, StyleSheet } from "react-native";
import { T } from "@/components/design/primitives";
import { useTheme } from "@/theme/theme";

type Props = {
  label: string;
  selected?: boolean;
  icon?: IconComponent;
  onPress?: () => void;
};

export function Chip({ label, selected = false, icon: Icon, onPress }: Props) {
  const { c } = useTheme();
  const fg = selected ? c.onAction : c.text;
  return (
    <Pressable
      accessibilityRole={onPress ? "button" : "text"}
      accessibilityState={{ selected }}
      disabled={onPress === undefined}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, { backgroundColor: selected ? c.action : c.soft, opacity: pressed ? 0.8 : 1 }]}
    >
      {Icon !== undefined && <Icon size={16} color={fg} />}
      <T size={14} weight={600} lh={19} color={fg}>
        {label}
      </T>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { minHeight: 40, borderRadius: 14, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14 },
});
