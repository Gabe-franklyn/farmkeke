import { StyleSheet, View } from "react-native";
import { Pin, PinCheck } from "@/components/icons";
import { Link, Spinner, T } from "@/components/design/primitives";
import { DPin } from "@/components/icons/design";
import { colors, spacing } from "@/theme/tokens";
import { themed, useScheme } from "@/theme/theme";

/** The "Drop-off pin" row: icon, label and status line, and one button. */
export function PinRow({
  set,
  subtitle,
  buttonLabel,
  loading = false,
  onPress,
}: {
  set: boolean;
  subtitle: string;
  buttonLabel: string;
  loading?: boolean;
  onPress: () => void;
}) {
  useScheme();
  return (
    <View style={styles.row}>
      <View style={[styles.icon, set && styles.iconOn]}>
        {set ? <PinCheck size={21} color={colors.forest} variant="solid" /> : <DPin size={21} color={colors.limeInk} />}
      </View>
      <View style={styles.flex}>
        <T size={16} weight={600} lh={21}>
          Drop-off pin
        </T>
        <T size={13} lh={19} color="secondary" style={styles.sub}>
          {subtitle}
        </T>
      </View>
      {loading ? <Spinner /> : <Link label={buttonLabel} size={13} onPress={onPress} style={styles.link} />}
    </View>
  );
}

const styles = themed(() => (StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 13, minHeight: 70 },
  icon: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.surfaceSoft, alignItems: "center", justifyContent: "center" },
  iconOn: { backgroundColor: colors.tint },
  flex: { flex: 1 },
  sub: { marginTop: 2 },
  link: { alignSelf: "center" },
})));
