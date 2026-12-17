// Screen-to-screen motion, shared by every navigator so the whole app moves
// the same way. Timing and curves come from the motion system
// (src/theme/motion.ts); the root stack's transitions live in
// components/motion/screenMotion.tsx. All of it runs natively, off the JS
// thread.
import { Platform } from "react-native";
import { duration, ease, navEase } from "./motion";

/** The arrival curve for React Native's Animated (kept under its old name). */
export const APPLE_EASE = navEase.out;

/** The arrival curve for Reanimated (kept under its old name). */
export const APPLE_EASE_UI = ease.out;

/** Durations (ms) for screen changes, from the motion system. */
export const transition = {
  open: duration.screen,
  close: duration.screenBack,
  sheetOpen: duration.sheet,
  sheetClose: duration.exit + 40,
  fade: duration.fade,
} as const;

/**
 * Pushing onto a nested native stack: iPhone keeps UIKit's own push, Android
 * the iOS-style slide rather than the system's slower Material transition.
 */
export const pushAnimation = Platform.OS === "android" ? ("ios_from_right" as const) : ("default" as const);

/** Options for the nested native stacks: no header, the push animation above. */
export const stackScreenOptions = {
  headerShown: false,
  animation: pushAnimation,
} as const;

/** Switching tabs: a quick cross-fade (the tab bar icon does its own small scale). */
export const tabTransition = {
  animation: "fade",
  transitionSpec: { animation: "timing", config: { duration: 180, easing: navEase.out } },
} as const;
