// The shared button, in the redesign's look (Farmkeke-Design-v3): the
// primary action fill (forest, lime in dark) with its own text colour, a soft
// fill for secondary actions, an outline, a quiet text button and a danger
// tint. "hero" and "large" are the 57pt actions; default is 50pt.
import type { IconComponent } from "@/components/icons";
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { T } from "@/components/design/primitives";
import { useTheme } from "@/theme/theme";
import { PressableScale } from "./PressableScale";

type Variant = "primary" | "dark" | "black" | "secondary" | "outline" | "ghost" | "danger" | "glass";

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: "default" | "large" | "small" | "hero";
  icon?: IconComponent;
  iconRight?: IconComponent;
  /** Fully rounded ends. */
  pill?: boolean;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
};

export function Button({
  label,
  onPress,
  variant = "primary",
  size = "default",
  icon: Icon,
  iconRight: IconRight,
  pill = false,
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  accessibilityHint,
}: Props) {
  const { c } = useTheme();
  const look: Record<Variant, { bg: string; fg: string; border?: string }> = {
    primary: { bg: c.action, fg: c.onAction },
    dark: { bg: c.action, fg: c.onAction },
    black: { bg: c.action, fg: c.onAction },
    secondary: { bg: c.soft, fg: c.accent },
    outline: { bg: c.card, fg: c.accent, border: c.rule },
    ghost: { bg: "transparent", fg: c.accent },
    danger: { bg: c.dangerSoft, fg: c.danger },
    glass: { bg: "rgba(255,255,255,0.10)", fg: "#FFFFFF", border: "rgba(255,255,255,0.24)" },
  };
  const filled = variant === "primary" || variant === "dark" || variant === "black";
  const { bg, fg, border } = disabled && filled ? { bg: c.rule, fg: c.secondary, border: undefined } : look[variant];
  const small = size === "small";
  const height = size === "hero" || size === "large" ? 57 : small ? 36 : 50;
  const inactive = disabled || loading;

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={[
        styles.base,
        {
          minHeight: height,
          backgroundColor: bg,
          borderRadius: small || pill ? height / 2 : 17,
          paddingHorizontal: small ? 16 : 24,
        },
        border !== undefined && { borderColor: border, borderWidth: 1 },
        fullWidth && styles.fullWidth,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={styles.content}>
          {Icon !== undefined && <Icon size={small ? 16 : 20} color={fg} />}
          <T size={small ? 13 : 15} weight={600} lh={small ? 17 : 20} color={fg} align="center" style={{ flexShrink: 1 }}>
            {label}
          </T>
          {IconRight !== undefined && <IconRight size={small ? 16 : 20} color={fg} />}
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: "center", justifyContent: "center" },
  fullWidth: { alignSelf: "stretch" },
  content: { maxWidth: "100%", flexDirection: "row", alignItems: "center", gap: 8 },
});
