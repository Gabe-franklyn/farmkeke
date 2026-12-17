// Sign-in steps slide in from the right, with swipe-back from the edge on
// iPhone and Android (the motion system's slide, components/motion/screenMotion.tsx).
// The flow itself (screens, order, what each does) is unchanged.
import { Stack } from "expo-router/js-stack";
import { flowScreenOptions } from "@/components/motion/screenMotion";
import { useReduceMotion } from "@/lib/useReduceMotion";
import { colors } from "@/theme/tokens";
import { useScheme } from "@/theme/theme";

export default function AuthLayout() {
  useScheme();
  const reduceMotion = useReduceMotion();
  return <Stack screenOptions={flowScreenOptions(reduceMotion, colors.canvas)} />;
}
