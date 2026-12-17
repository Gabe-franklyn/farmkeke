// Small interactions of the motion system (src/theme/motion.ts): a badge or
// heart that pops, a number that rolls up or down, a field that shakes once on
// an error, a success mark that scales in with a success buzz, and skeletons
// that fade into the real content. Only opacity and transforms animate, on
// the UI thread. Reduce motion skips the movement.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  FadeIn,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { errorFeedback, successFeedback } from "@/lib/haptics";
import { reduceMotionNow, useReduceMotion } from "@/lib/useReduceMotion";
import { duration, ease, spring } from "@/theme/motion";

/**
 * Pops its content (scales to 120% and settles back) each time `trigger`
 * changes after the first render: the cart badge count, a heart filling.
 */
export function Pop({ trigger, scaleTo = 1.2, style, children }: { trigger: unknown; scaleTo?: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const scale = useSharedValue(1);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduceMotionNow()) return;
    scale.value = withSequence(withTiming(scaleTo, { duration: 90, easing: ease.out }), withSpring(1, spring.settle));
  }, [trigger, scale, scaleTo]);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}

/**
 * A number that slides up into place when it goes up and down when it goes
 * down (quantities). `children` draws the number; it is re-drawn as it changes.
 */
export function RollingNumber({ value, children, style }: { value: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const y = useSharedValue(0);
  const opacity = useSharedValue(1);
  const last = useRef(value);
  useEffect(() => {
    const before = last.current;
    last.current = value;
    if (before === value || reduceMotionNow()) return;
    const from = value > before ? 10 : -10;
    y.value = from;
    opacity.value = 0.2;
    y.value = withTiming(0, { duration: duration.tap, easing: ease.out });
    opacity.value = withTiming(1, { duration: duration.tap, easing: ease.out });
  }, [value, y, opacity]);
  const animated = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ translateY: y.value }] }));
  return (
    <View style={[{ overflow: "hidden" }, style]}>
      <Animated.View style={animated}>{children}</Animated.View>
    </View>
  );
}

/**
 * A gentle one-time shake for a field or a PIN row with an error, with an
 * error buzz. Spread `style` onto an Animated.View around the field; call
 * `shake()` when the error appears.
 */
export function useShake() {
  const x = useSharedValue(0);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const shake = () => {
    errorFeedback();
    if (reduceMotionNow()) return;
    const t = (to: number, ms: number) => withTiming(to, { duration: ms, easing: ease.out });
    x.value = withSequence(t(-7, 50), t(6, 60), t(-4, 60), t(2, 60), t(0, 60));
  };
  return { style, shake };
}

/**
 * A status mark (the round badge on success, empty and error screens): scales
 * in from 60% and settles. With `buzz`, a success tick (order placed, payment
 * confirmed, payment released) lands with a success buzz.
 */
export function SuccessPop({ delay = 0, buzz = true, style, children }: { delay?: number; buzz?: boolean; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const reduce = useReduceMotion();
  const scale = useSharedValue(reduce ? 1 : 0.6);
  const opacity = useSharedValue(0);
  useEffect(() => {
    const timer = buzz ? setTimeout(successFeedback, delay + 120) : undefined;
    opacity.value = withDelay(delay, withTiming(1, { duration: duration.tap, easing: ease.out, reduceMotion: ReduceMotion.Never }));
    if (!reduce) scale.value = withDelay(delay, withSpring(1, spring.settle));
    return () => clearTimeout(timer);
    // Plays once, when the screen shows its state
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const animated = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ scale: scale.value }] }));
  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}

/**
 * A skeleton while `loading`, then the real content fading in over it, so
 * nothing jumps. Content that is already there on the first render just shows.
 */
export function ContentSwap({ loading, skeleton, children, style }: { loading: boolean; skeleton: ReactNode; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const [hadSkeleton] = useState(loading);
  if (loading) return <>{skeleton}</>;
  return (
    <Animated.View entering={hadSkeleton ? FadeIn.duration(duration.reveal).easing(ease.out).reduceMotion(ReduceMotion.Never) : undefined} style={style}>
      {children}
    </Animated.View>
  );
}
