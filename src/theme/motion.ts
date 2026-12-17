// The app's one motion system (Dec 2026). Every animation reads its timing,
// curve and spring from here, so the whole app moves the same way: fast and
// crisp, nothing over 400 ms. Content arrives top to bottom (like Access
// Bank); screens slide in from the right (like Moniepoint). Only opacity and
// transforms animate, on the UI thread. With the phone's "Reduce motion"
// setting on, reveals and slides become quick fades.
//
// Pieces built on these values live in src/components/motion/ (Reveal,
// Pop, RollingNumber, SuccessMark, useShake, ContentSwap), plus
// PressableScale, BottomSheet, the tab bar and the screen transitions
// (screenMotion.tsx).
import { Easing as RNEasing } from "react-native";
import { Easing } from "react-native-reanimated";

/** Durations in ms. Leaving is quicker than arriving. */
export const duration = {
  /** A press, a toggle, a tab change, a number rolling. */
  tap: 150,
  /** Content revealing on a screen. */
  reveal: 250,
  /** A screen sliding in. */
  screen: 320,
  /** A screen sliding back out. */
  screenBack: 280,
  /** A sheet or modal rising. */
  sheet: 320,
  /** Something leaving (a sheet closing, a toast going). */
  exit: 200,
  /** The plain fade used instead of motion when Reduce motion is on. */
  fade: 150,
} as const;

/** The two curves: things arriving ease out; things leaving ease in, a touch faster. */
const OUT = [0.2, 0.8, 0.2, 1] as const;
const IN = [0.4, 0, 1, 1] as const;

/** Curves for Reanimated (withTiming, layout animations). */
export const ease = {
  out: Easing.bezier(...OUT),
  in: Easing.bezier(...IN),
} as const;

/** The same curves as plain functions, callable inside worklets. */
export const easeFn = {
  out: Easing.bezierFn(...OUT),
  in: Easing.bezierFn(...IN),
} as const;

/** The same curves for React Native's Animated (the screen transitions). */
export const navEase = {
  out: RNEasing.bezier(...OUT),
  in: RNEasing.bezier(...IN),
} as const;

/** Springs: high damping, no wobble. */
export const spring = {
  /** Letting go of something pressed. */
  press: { damping: 22, stiffness: 420, mass: 0.6 },
  /** Sheets and drags settling. */
  sheet: { damping: 30, stiffness: 300, mass: 1, overshootClamping: true },
  /** Settling after a pop (badge, heart). */
  settle: { damping: 18, stiffness: 380, mass: 0.6 },
} as const;

/** How far a pressed button or card shrinks. */
export const PRESSED_SCALE = 0.97;

/** Top-to-bottom reveals. */
export const reveal = {
  /** How far content rises as it fades in (pt). */
  rise: 14,
  /** The gap between one item and the next (ms). */
  step: 45,
  /** The last item starts no later than this (ms), however long the screen. */
  maxStart: 300,
  /** In a list, only this many items stagger; the rest just appear. */
  listItems: 8,
  /** Content mounting within this long of its screen's first appearance reveals with it (ms). */
  window: 700,
} as const;

/** When the item at `index` (0 = top of the screen) starts its reveal. */
export function revealDelay(index: number): number {
  return Math.min(Math.max(index, 0) * reveal.step, reveal.maxStart);
}
