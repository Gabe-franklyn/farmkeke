// A small status label (order and listing states) in the redesign's colours.
import { StyleSheet, View } from "react-native";
import { T } from "@/components/design/primitives";
import { useTheme } from "@/theme/theme";

export type BadgeTone = "success" | "pending" | "error" | "brand" | "neutral";

export function StatusBadge({ label, tone }: { label: string; tone: BadgeTone }) {
  const { c } = useTheme();
  const look = {
    success: { bg: c.selection, fg: c.accent },
    pending: { bg: c.warning, fg: c.gold },
    error: { bg: c.dangerSoft, fg: c.danger },
    brand: { bg: c.selection, fg: c.accent },
    neutral: { bg: c.soft, fg: c.secondary },
  }[tone];
  return (
    <View style={[styles.badge, { backgroundColor: look.bg }]}>
      <T size={12} weight={600} lh={16} color={look.fg}>
        {label}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: "flex-start", borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
});
