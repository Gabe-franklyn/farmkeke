// An empty or error state inside a screen: a soft round mark, a title, one
// sentence and one action, in the redesign's look.
import type { IconComponent } from "@/components/icons";
import { StyleSheet, View } from "react-native";
import { Action, T } from "@/components/design/primitives";
import { SuccessPop } from "@/components/motion/feedback";
import { Reveal } from "@/components/motion/reveal";
import { useTheme } from "@/theme/theme";

type Props = {
  icon: IconComponent;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: "brand" | "error";
};

export function EmptyState({ icon: Icon, title, message, actionLabel, onAction, tone = "brand" }: Props) {
  const { c } = useTheme();
  const error = tone === "error";
  return (
    <View style={styles.wrap}>
      {/* Motion: the mark pops in, then the title, message and action reveal in turn */}
      <SuccessPop buzz={false} delay={60}>
        <View style={[styles.mark, { backgroundColor: error ? c.dangerSoft : c.selection }]}>
          <Icon size={28} color={error ? c.danger : c.accent} />
        </View>
      </SuccessPop>
      <Reveal index={2} style={styles.text}>
        <T size={20} weight={700} lh={26} ls={-3} align="center" accessibilityRole="header" style={styles.title}>
          {title}
        </T>
        <T size={15} lh={21} color="secondary" align="center" style={styles.message}>
          {message}
        </T>
      </Reveal>
      {actionLabel !== undefined && onAction !== undefined && (
        <Reveal index={3} style={styles.action}>
          <Action label={actionLabel} onPress={onAction} height={50} style={styles.actionButton} />
        </Reveal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", paddingHorizontal: 28 },
  mark: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center" },
  title: { marginTop: 16 },
  message: { marginTop: 8, maxWidth: 320 },
  text: { alignItems: "center" },
  action: { marginTop: 22, alignSelf: "center" },
  actionButton: { paddingHorizontal: 32 },
});
