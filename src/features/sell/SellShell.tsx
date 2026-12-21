// The frame of the farmer sign-up screens (Dec 2026 redesign, 057–064): the
// round back (or close) control with the step's name and "N of 5", the five
// numbered steps (Phone, Profile, Photos, Bank, Review) with done ones ticked,
// a 32pt headline, the content, and the main button pinned at the foot.
import { router } from "expo-router";
import { countItems, Reveal, Stagger } from "@/components/motion/reveal";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Eyebrow, T, TopBar } from "@/components/design/primitives";
import { DCheck } from "@/components/icons/design";
import { useKeyboardOpen } from "@/lib/useKeyboardOpen";
import { useTheme } from "@/theme/theme";

/** Sign-up has five steps: phone, about you, photos, bank, review. */
export const SELL_STEPS = 5;
const STEP_NAMES = ["Phone", "Profile", "Photos", "Bank", "Review"] as const;
const STEP_TITLES = ["Verify your phone", "Grower profile", "Farm verification", "Payouts", "Review"] as const;

type Tone = "light" | "dark";

/** The step's headline: an optional eyebrow, the 32pt title and a line under it. */
export function SellTitle({
  title,
  accent,
  note,
  overline,
  center = false,
}: {
  title: string;
  accent?: string;
  note?: string;
  overline?: string;
  tone?: Tone;
  center?: boolean;
}) {
  return (
    <View style={[styles.titleWrap, center && styles.center]}>
      {overline ? <Eyebrow>{overline}</Eyebrow> : null}
      <T size={32} weight={700} lh={35} ls={-3} align={center ? "center" : undefined} accessibilityRole="header">
        {accent ? `${title} ${accent}` : title}
      </T>
      {note ? (
        <T size={15} lh={22} color="secondary" align={center ? "center" : undefined} style={styles.note}>
          {note}
        </T>
      ) : null}
    </View>
  );
}

/** The five numbered steps with their names; done steps ticked and joined in the accent. */
export function SellSteps({ current }: { current: number }) {
  return <StepRail names={STEP_NAMES} current={current} />;
}

/** Numbered steps with names (sign-up 058–064, listings 077–081). */
export function StepRail({ names, current }: { names: readonly string[]; current: number }) {
  const { c } = useTheme();
  return (
    <View style={styles.steps} accessible accessibilityRole="progressbar" accessibilityLabel={`Step ${current} of ${names.length}: ${names[current - 1]}`}>
      {names.map((name, i) => {
        const n = i + 1;
        const done = n < current;
        const now = n === current;
        return (
          <View key={name} style={styles.step}>
            {i > 0 ? <View style={[styles.connector, { backgroundColor: n <= current ? c.accent : c.rule }]} /> : null}
            <View style={[styles.dot, { backgroundColor: done || now ? c.action : c.soft }]}>
              {done ? (
                <DCheck size={16} color={c.onAction} strokeWidth={2.2} />
              ) : (
                <T size={12} weight={700} lh={16} color={now ? c.onAction : "secondary"}>
                  {String(n)}
                </T>
              )}
            </View>
            <T size={12} weight={now ? 700 : 500} lh={16} color={now ? "accent" : "secondary"} style={styles.stepName}>
              {name}
            </T>
          </View>
        );
      })}
    </View>
  );
}

type Props = {
  children: ReactNode;
  /** The main button (and anything under it). */
  footer?: ReactNode;
  back?: "back" | "close";
  onBack?: () => void;
  /** Kept for callers; the redesign uses the canvas for every step. */
  tone?: Tone;
  /** Shows the step's name, "N of 5" and the numbered steps. */
  step?: { current: number; progress?: number };
  /** The name beside the back control when there's no step ("Farmer access"). */
  title?: string;
  /** Keep the footer at the bottom of the screen (default) or let it follow the content. */
  pinFooter?: boolean;
  /** Replaces the content padding, for screens that lay themselves out (the PIN pad). */
  bare?: boolean;
  /** Shown at the right of the top row ("Forgot PIN?"); the step count when there's a step. */
  right?: ReactNode;
};

export function SellShell({ children, footer, back = "back", onBack, step, title, pinFooter = true, bare = false, right }: Props) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const keyboardOpen = useKeyboardOpen();
  const leave = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace("/home")));

  return (
    <View style={[styles.screen, { backgroundColor: c.canvas, paddingTop: insets.top }]}>
      <Reveal index={0}>
      <TopBar
        onBack={leave}
        back={back}
        title={step ? STEP_TITLES[step.current - 1] : title}
        right={
          step ? (
            <T size={14} weight={600} lh={19} color="accent">
              {`${step.current} of ${SELL_STEPS}`}
            </T>
          ) : (
            right
          )
        }
      />
      </Reveal>
      {step ? (
        <Reveal index={1}>
          <SellSteps current={step.current} />
        </Reveal>
      ) : null}
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          contentContainerStyle={[bare ? styles.bare : styles.content, { paddingTop: step ? 20 : 27 }, styles.grow]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Stagger from={2}>{children}</Stagger>
          {footer && !pinFooter ? <Reveal index={2 + countItems(children)} style={styles.footerInline}>{footer}</Reveal> : null}
        </ScrollView>
        {footer && pinFooter ? (
          <Reveal index={2 + countItems(children)} style={[styles.footerPinned, { paddingBottom: keyboardOpen ? 10 : Math.max(insets.bottom, 12) + 11 }]}>
            {footer}
          </Reveal>
        ) : null}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  steps: { flexDirection: "row", marginTop: 20, marginHorizontal: 20, height: 62 },
  step: { flex: 1, alignItems: "center" },
  connector: { position: "absolute", top: 13, right: "50%", width: 44, height: 2, marginRight: 17 },
  dot: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center", marginTop: 1 },
  stepName: { marginTop: 8 },
  content: { paddingHorizontal: 20, paddingBottom: 24, gap: 14 },
  bare: { paddingHorizontal: 20, paddingBottom: 16 },
  grow: { flexGrow: 1 },
  footerInline: { marginTop: 16, gap: 12 },
  footerPinned: { paddingHorizontal: 20, paddingTop: 12, gap: 12 },
  titleWrap: { marginBottom: 6 },
  center: { alignItems: "center" },
  note: { marginTop: 11 },
});
