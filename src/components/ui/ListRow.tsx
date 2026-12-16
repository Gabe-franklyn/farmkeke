import { ChevronRight, type IconComponent } from "@/components/icons";
import { Children, type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { androidUi, ripple } from "@/theme/platform";
import { borders, colors, radii, spacing } from "@/theme/tokens";
import { fonts } from "@/theme/typography";
import { Text } from "./Text";
import { themed, useScheme } from "@/theme/theme";

type RowProps = {
  icon: IconComponent;
  title: string;
  subtitle?: string;
  onPress: () => void;
  tone?: "default" | "danger";
  /** Shown before the chevron (an avatar, a count). */
  trailing?: ReactNode;
};

/** Settings row: the icon in a soft green square, title, optional subtitle, chevron. */
export function ListRow({ icon: Icon, title, subtitle, onPress, tone = "default", trailing }: RowProps) {
  useScheme();
  const danger = tone === "danger";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
      onPress={onPress}
      android_ripple={ripple}
      style={({ pressed }) => [styles.row, pressed && !androidUi && styles.pressed]}
    >
      <View style={[styles.icon, danger && styles.iconDanger]}>
        <Icon size={20} color={danger ? colors.error : colors.limeInk} />
      </View>
      <View style={styles.copy}>
        <Text variant="body" color={danger ? colors.error : colors.ink} numberOfLines={1} style={styles.title}>
          {title}
        </Text>
        {subtitle !== undefined && (
          <Text variant="small" numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </View>
      {trailing}
      {!danger && <ChevronRight size={18} color={colors.inkSoft} />}
    </Pressable>
  );
}

/**
 * A rounded card of rows under a small grey label. Grey on white screens
 * (the Settings & Support design); `tone="white"` on grey screens.
 */
export function ListGroup({ title, children, tone = "grey", badge }: { title?: string; children: ReactNode; tone?: "grey" | "white"; badge?: string }) {
  useScheme();
  const rows = Children.toArray(children).filter(Boolean);
  return (
    <View style={styles.groupWrap}>
      {title !== undefined && (
        <View style={styles.label}>
          <Text variant="small" style={styles.labelText}>
            {title}
          </Text>
          {badge ? (
            <View style={styles.badge}>
              <Text variant="small" color={colors.white} style={styles.badgeText}>
                {badge}
              </Text>
            </View>
          ) : null}
        </View>
      )}
      <View style={[styles.group, tone === "white" && styles.groupWhite]}>
        {rows.map((row, i) => (
          // A crisp line between rows, starting after the icon
          <View key={i}>
            {row}
            {i > 0 ? <View pointerEvents="none" style={styles.divider} /> : null}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = themed(() => (StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 13, minHeight: 70, paddingVertical: 10 },
  icon: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.surfaceSoft, alignItems: "center", justifyContent: "center" },
  iconDanger: { backgroundColor: colors.errorSoft },
  // Drawn over the row's top edge, starting after the icon
  divider: { position: "absolute", top: 0, right: 0, left: 55, height: 1, backgroundColor: colors.line },
  pressed: { opacity: 0.7 },
  copy: { flex: 1, gap: 3 },
  title: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 21, letterSpacing: -0.13 },
  groupWrap: { gap: 6 },
  label: { flexDirection: "row", alignItems: "center", gap: spacing.sm, paddingHorizontal: 0, marginBottom: 2 },
  labelText: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 26, letterSpacing: -0.6, color: colors.ink },
  badge: { backgroundColor: colors.danger, borderRadius: radii.pill, paddingHorizontal: 8, paddingVertical: 1 },
  badgeText: { fontSize: 10, lineHeight: 14, fontFamily: fonts.semibold, color: colors.onForestFill },
  group: { backgroundColor: "transparent" },
  groupWhite: { backgroundColor: "transparent" },
})));
