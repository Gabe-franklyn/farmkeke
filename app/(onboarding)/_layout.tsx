// Onboarding steps slide in from the right, with swipe-back from the edge on
// iPhone and Android (the motion system's slide, components/motion/screenMotion.tsx).
import { Stack } from "expo-router/js-stack";
import { flowScreenOptions } from "@/components/motion/screenMotion";
import { useReduceMotion } from "@/lib/useReduceMotion";
import { colors } from "@/theme/tokens";
import { useScheme } from "@/theme/theme";

export default function OnboardingLayout() {
  useScheme();
  const reduceMotion = useReduceMotion();
  return <Stack screenOptions={flowScreenOptions(reduceMotion, colors.canvas)} />;
}
