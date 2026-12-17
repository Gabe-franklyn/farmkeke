// Buttons and cards shrink to 97% under the finger and spring back crisply
// when let go (motion system, src/theme/motion.ts). Skipped with Reduce motion.
// The press never delays the tap itself.
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useReduceMotion as useReducedMotion } from "@/lib/useReduceMotion";
import { ease, PRESSED_SCALE, spring } from "@/theme/motion";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Press in quickly (well inside the 150 ms tap budget); let go and it springs back with no bounce.
const PRESS_IN = { duration: 100, easing: ease.out } as const;

type Props = Omit<PressableProps, "style"> & {
  style?: StyleProp<ViewStyle>;
  /** How far the element shrinks while pressed. */
  pressedScale?: number;
};

/** Pressable that shrinks a touch under the finger (skipped with reduce motion). */
export function PressableScale({ style, pressedScale = PRESSED_SCALE, onPressIn, onPressOut, ...rest }: Props) {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <AnimatedPressable
      {...rest}
      onPressIn={(event) => {
        if (!reduceMotion) scale.value = withTiming(pressedScale, PRESS_IN);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        if (!reduceMotion) scale.value = withSpring(1, spring.press);
        onPressOut?.(event);
      }}
      style={[style, animatedStyle]}
    />
  );
}
