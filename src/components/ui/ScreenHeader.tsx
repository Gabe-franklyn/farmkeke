// The shared screen header in the redesign's look: the 44pt round back
// control and a 16pt title beside it (as on 025, 040, 043…), or a large title
// on tab roots, with an optional element on the right.
import { router } from "expo-router";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { RoundButton, T, Title } from "@/components/design/primitives";
import { DBack } from "@/components/icons/design";

type Props = {
  title: string;
  /** Hide the back control on tab roots. */
  showBack?: boolean;
  onBack?: () => void;
  right?: ReactNode;
  /** A short line under the title */
  subtitle?: string;
};

export function ScreenHeader({ title, showBack = true, onBack, right, subtitle }: Props) {
  if (!showBack) {
    return (
      <View style={styles.root}>
        <View style={styles.rootRow}>
          <Title size={32} style={styles.flex}>
            {title}
          </Title>
          {right}
        </View>
        {subtitle ? (
          <T size={15} lh={20} color="secondary" style={styles.subtitle}>
            {subtitle}
          </T>
        ) : null}
      </View>
    );
  }
  return (
    <View>
      <View style={styles.row}>
        <RoundButton icon={DBack} label={`Back. ${title}`} onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace("/home")))} />
        <T size={16} weight={600} lh={21} numberOfLines={1} maxFontSizeMultiplier={1.3} accessibilityRole="header" style={styles.title}>
          {title}
        </T>
        {right}
      </View>
      {subtitle ? (
        <T size={13} lh={17} color="secondary" style={styles.backSubtitle}>
          {subtitle}
        </T>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { height: 44, marginTop: 2, marginHorizontal: 20, marginBottom: 12, flexDirection: "row", alignItems: "center", gap: 12 },
  title: { flex: 1, marginLeft: 3 },
  backSubtitle: { marginHorizontal: 20, marginTop: -6, marginBottom: 12 },
  root: { marginHorizontal: 20, marginTop: 16, marginBottom: 16 },
  rootRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  subtitle: { marginTop: 8 },
});
