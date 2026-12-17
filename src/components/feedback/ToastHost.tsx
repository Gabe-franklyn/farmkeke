// The dark pill toast at the top (motion system, Dec 2026): it slides down
// from above the screen while growing from 94%, and slides back up to leave.
// Only transforms and opacity animate (the earlier "island" stretched its
// width and height). A new message arriving while one is open swaps the text
// in place with a small pulse instead of closing and reopening. Everything
// runs on the UI thread; with reduce motion on it's a plain fade.
import { router } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useReduceMotion as useReducedMotion } from "@/lib/useReduceMotion";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CheckCircle, Info } from "@/components/icons";
import { Text } from "@/components/ui";
import { useToast, type Toast } from "@/store/toast";
import { duration, ease, spring } from "@/theme/motion";
import { colors, spacing } from "@/theme/tokens";
import { fonts } from "@/theme/typography";
import { useScreenWidth } from "@/theme/useScreenSize";
import { themed, useScheme } from "@/theme/theme";

const SHOW_MS = 3200;
const HEIGHT = 56;
const EASE_OUT = ease.out;

export function ToastHost() {
  useScheme();
  const current = useToast((s) => s.current);
  const hide = useToast((s) => s.hide);
  const width = useScreenWidth();
  const insets = useSafeAreaInsets();
  const reduce = useReducedMotion();
  const full = width - spacing.screen * 2;

  // What's on screen; it outlives `current` while the exit plays.
  const [shown, setShown] = useState<Toast | null>(null);
  const drop = useSharedValue(0); // 0 above the screen, 1 resting
  const content = useSharedValue(0);
  const pulse = useSharedValue(1);

  // What the animation is doing now, read without re-running the effect.
  const phase = useRef<"hidden" | "open" | "closing">("hidden");
  const clear = useCallback(() => {
    phase.current = "hidden";
    setShown(null);
  }, []);

  useEffect(() => {
    if (current !== null) {
      if (phase.current === "open") {
        // Replace in place: blink the text and give the pill a small pulse.
        content.value = withSequence(withTiming(0.2, { duration: 70 }), withTiming(1, { duration: 140, easing: EASE_OUT }));
        if (!reduce) pulse.value = withSequence(withTiming(1.035, { duration: 90 }), withSpring(1, { damping: 14, stiffness: 400 }));
      } else if (reduce) {
        drop.value = 1;
        content.value = withTiming(1, { duration: duration.fade });
      } else {
        // Enter (or re-open mid-exit, carrying on from wherever it is): the
        // pill slides down, then the text fades up.
        drop.value = withSpring(1, spring.sheet);
        content.value = withDelay(80, withTiming(1, { duration: duration.tap, easing: EASE_OUT }));
      }
      phase.current = "open";
      setShown(current);
      const t = setTimeout(hide, SHOW_MS);
      return () => clearTimeout(t);
    }
    if (phase.current !== "open") return;
    // Exit: the text goes, the pill shrinks to the dot, the dot lifts away.
    phase.current = "closing";
    const done = (finished?: boolean) => {
      "worklet";
      // Not when a new toast interrupted the exit
      if (finished) runOnJS(clear)();
    };
    content.value = withTiming(0, { duration: 90 });
    if (reduce) {
      drop.value = withTiming(0, { duration: 150 }, done);
      return;
    }
    drop.value = withTiming(0, { duration: duration.exit, easing: ease.in }, done);
  }, [current, hide, clear, reduce, drop, content, pulse]);

  const pill = useAnimatedStyle(() => ({
    // Fades as it lifts away, so it never lingers
    opacity: reduce ? content.value : interpolate(drop.value, [0, 0.6], [0, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: reduce ? 0 : interpolate(drop.value, [0, 1], [-90, 0]) },
      { scale: (reduce ? 1 : interpolate(drop.value, [0, 1], [0.94, 1], Extrapolation.CLAMP)) * pulse.value },
    ],
  }));
  const inner = useAnimatedStyle(() => ({
    opacity: content.value,
    transform: [{ scale: interpolate(content.value, [0, 1], [0.94, 1]) }],
  }));

  if (shown === null) return null;
  const Icon = shown.tone === "success" ? CheckCircle : Info;
  const iconColor = shown.tone === "error" ? colors.badge : colors.lime;

  return (
    <View pointerEvents="box-none" style={[styles.layer, { top: insets.top + spacing.sm }]}>
      <Animated.View style={[styles.pill, { width: full, height: HEIGHT, borderRadius: HEIGHT / 2 }, pill]} accessibilityLiveRegion="polite" accessibilityRole="alert">
        <Animated.View style={[styles.content, { width: full }, inner]}>
          <Icon size={22} color={iconColor} variant="solid" />
          <Text variant="label" color={colors.white} numberOfLines={2} maxFontSizeMultiplier={1.2} style={styles.message}>
            {shown.message}
          </Text>
          {shown.action !== undefined && (
            <Pressable
              accessibilityRole="button"
              hitSlop={10}
              onPress={() => {
                const { href, onPress } = shown.action!;
                hide();
                onPress?.();
                if (href) router.push(href);
              }}
            >
              <Text variant="label" color={colors.lime} style={styles.action}>
                {shown.action.label}
              </Text>
            </Pressable>
          )}
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = themed(() => (StyleSheet.create({
  layer: { position: "absolute", left: 0, right: 0, alignItems: "center", zIndex: 100 },
  pill: {
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ink,
    shadowColor: "#000",
    shadowOpacity: 0.22,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  content: { height: HEIGHT, flexDirection: "row", alignItems: "center", gap: spacing.md, paddingHorizontal: spacing.lg },
  message: { flex: 1 },
  action: { fontFamily: fonts.semibold },
})));
