// An inline message in the redesign's look: soft selection (info), warm
// (waiting) or danger tint (error), with an icon and the text.
import type { IconComponent } from "@/components/icons";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { T } from "@/components/design/primitives";
import { DInfo } from "@/components/icons/design";
import { useTheme } from "@/theme/theme";

type Tone = "brand" | "error" | "pending";

type Props = {
  tone?: Tone;
  icon?: IconComponent;
  children: ReactNode;
};

export function Notice({ tone = "brand", icon, children }: Props) {
  const { c } = useTheme();
  const look = {
    brand: { bg: c.soft, fg: c.text, icon: c.accent },
    error: { bg: c.dangerSoft, fg: c.danger, icon: c.danger },
    pending: { bg: c.warning, fg: c.gold, icon: c.gold },
  }[tone];
  const Icon = icon ?? DInfo;
  return (
    <View accessibilityLiveRegion={tone === "error" ? "polite" : "none"} style={[styles.box, { backgroundColor: look.bg }]}>
      <Icon size={19} color={look.icon} />
      <View style={styles.copy}>
        {typeof children === "string" ? (
          <T size={14} lh={19} color={look.fg}>
            {children}
          </T>
        ) : (
          children
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: "row", alignItems: "flex-start", gap: 12, paddingHorizontal: 14, paddingVertical: 13, borderRadius: 15 },
  copy: { flex: 1 },
});
