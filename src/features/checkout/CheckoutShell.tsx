// The frame every checkout step shares (designs 025–028, 103): back and
// "Checkout" with "2 of 4", the progress rail (done steps ticked, the current
// one filled, later ones soft), the step's title, its content, and the main
// action pinned at the bottom. An empty cart (paid on another screen, or
// emptied) goes back to the cart.
import { router } from "expo-router";
import { countItems, Reveal, Stagger } from "@/components/motion/reveal";
import { Fragment, useEffect, type ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { T, Title, TopBar } from "@/components/design/primitives";
import { DCheck } from "@/components/icons/design";
import { useCart } from "@/store/cart";
import { useTheme } from "@/theme/theme";

export const STEPS = ["Contact", "Method", "Address", "Review"] as const;

type Props = {
  step: 1 | 2 | 3 | 4;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer: ReactNode;
};

/** The four-step rail under the header. */
function Rail({ step }: { step: number }) {
  const { c } = useTheme();
  return (
    <View style={styles.rail} accessibilityRole="progressbar" accessibilityLabel={`Step ${step} of 4, ${STEPS[step - 1]}`} accessibilityValue={{ min: 1, max: 4, now: step }}>
      <View style={styles.dots}>
        {STEPS.map((name, i) => {
          const n = i + 1;
          const done = n < step;
          const current = n === step;
          return (
            <Fragment key={name}>
              {i > 0 && <View style={[styles.connector, { backgroundColor: n <= step ? c.action : c.rule }]} />}
              <View style={[styles.dot, { backgroundColor: done || current ? c.action : c.soft }]}>
                {done ? (
                  <DCheck size={15} color={c.onAction} strokeWidth={2.2} />
                ) : (
                  <T size={12} weight={700} lh={16} ls={-0.8} color={current ? c.onAction : "secondary"}>
                    {String(n)}
                  </T>
                )}
              </View>
            </Fragment>
          );
        })}
      </View>
      <View style={styles.labels}>
        {STEPS.map((name, i) => (
          <T key={name} size={12} weight={i + 1 === step ? 700 : 500} lh={16} color={i + 1 === step ? "accent" : "secondary"} align="center" style={styles.label}>
            {name}
          </T>
        ))}
      </View>
    </View>
  );
}

export function CheckoutShell({ step, title, subtitle, children, footer }: Props) {
  const { c } = useTheme();
  const empty = useCart((s) => s.lines.length === 0);
  useEffect(() => {
    if (empty) router.replace("/cart");
  }, [empty]);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.canvas }]}>
      <Reveal index={0}>
      <TopBar
        title="Checkout"
        onBack={() => (router.canGoBack() ? router.back() : router.replace("/cart"))}
        right={
          <T size={14} weight={600} lh={19} color="accent">
            {`${step} of ${STEPS.length}`}
          </T>
        }
      />
      </Reveal>
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Reveal index={1}>
            <Rail step={step} />
          </Reveal>
          <Reveal index={2}>
            <Title size={32} style={styles.title}>
              {title}
            </Title>
            {subtitle ? (
              <T size={15} lh={20} color="secondary" style={styles.subtitle}>
                {subtitle}
              </T>
            ) : null}
          </Reveal>
          <View style={styles.body}>
            <Stagger from={3}>{children}</Stagger>
          </View>
        </ScrollView>
        <Reveal index={3 + countItems(children)} style={styles.footer}>
          {footer}
        </Reveal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** A raised card on the canvas, for blocks within a step. */
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  return <View style={[styles.card, { backgroundColor: c.card, borderColor: c.rule }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  fill: { flex: 1 },
  rail: { marginTop: 20 },
  dots: { flexDirection: "row", alignItems: "center", paddingHorizontal: 35 },
  dot: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  connector: { flex: 1, height: 2, marginHorizontal: 3 },
  labels: { flexDirection: "row", marginTop: 8, paddingHorizontal: 1 },
  label: { flex: 1 },
  content: { paddingHorizontal: 20, paddingBottom: 24 },
  // The reference wraps long titles a little earlier than the full width
  title: { marginTop: 27, lineHeight: 38, maxWidth: 360 },
  subtitle: { marginTop: 9, marginLeft: 1 },
  body: { marginTop: 24, gap: 14 },
  footer: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16, gap: 8 },
  card: { borderRadius: 20, borderWidth: 1, padding: 16, gap: 12 },
});
