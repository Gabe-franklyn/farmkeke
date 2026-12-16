// A full-screen outcome without assigned artwork (too many tries, not found,
// paused…), in the redesign's look: the 54pt status mark, a large title and
// the message on the left, extra content, and the actions pinned at the
// bottom. Screens with assigned artwork use design/StateScreen.
import type { IconComponent } from "@/components/icons";
import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { T, Title } from "@/components/design/primitives";
import { useTheme } from "@/theme/theme";

type Tone = "brand" | "success" | "error" | "pending";

type Props = {
  icon: IconComponent;
  tone?: Tone;
  title: string;
  message: string;
  /** Extra content under the message (a notice, a list). */
  children?: ReactNode;
  /** Buttons pinned at the bottom. */
  actions: ReactNode;
  header?: ReactNode;
};

export function StatusScreen({ icon: Icon, tone = "brand", title, message, children, actions, header }: Props) {
  const { c } = useTheme();
  const look = {
    brand: { bg: c.action, fg: c.onAction },
    success: { bg: c.action, fg: c.onAction },
    error: { bg: c.dangerSoft, fg: c.danger },
    pending: { bg: c.warning, fg: c.gold },
  }[tone];
  return (
    <SafeAreaView edges={["top", "bottom"]} style={[styles.screen, { backgroundColor: c.canvas }]}>
      {header}
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={[styles.mark, { backgroundColor: look.bg }]}>
          <Icon size={25} color={look.fg} />
        </View>
        <Title size={32} style={styles.title}>
          {title}
        </Title>
        <T size={15} lh={22} color="secondary" style={styles.message}>
          {message}
        </T>
        {children ? <View style={styles.extra}>{children}</View> : null}
      </ScrollView>
      <View style={styles.footer}>{actions}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 20, paddingVertical: 32 },
  mark: { width: 54, height: 54, borderRadius: 27, alignItems: "center", justifyContent: "center", marginLeft: 2 },
  title: { marginTop: 22 },
  message: { marginTop: 11, marginLeft: 1, maxWidth: 372 },
  extra: { marginTop: 22, gap: 12 },
  footer: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16, gap: 10 },
});
