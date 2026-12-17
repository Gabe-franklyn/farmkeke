// How screens arrive and leave (Dec 2026 motion system, src/theme/motion.ts).
// One transition everywhere, like Moniepoint: the new screen slides in from
// the right while the one underneath shifts left and dims; going back
// reverses it. 320 ms in, 280 ms back, on the system's ease-out curve, on the
// native driver. Swipe from the left edge goes back on iPhone and Android.
// Sign-in and other modal screens rise from the bottom and can be dragged
// down to close. With the phone's "reduce motion" setting on, every screen
// simply cross-fades. The root stack is the JavaScript stack
// (expo-router/js-stack) because Android's native stack can't swipe back and
// fixes its own timing.
import { useState, type ReactNode } from "react";
import { Platform } from "react-native";
import { CardStyleInterpolators, type StackNavigationOptions } from "expo-router/js-stack";
import { navEase } from "@/theme/motion";
import { transition } from "@/theme/navigation";
import { colors } from "@/theme/tokens";
import { themed, useScheme } from "@/theme/theme";

const timing = (duration: number, easing = navEase.out) => ({ animation: "timing", config: { duration, easing } }) as const;

// freezeOnBlur (Dec 2026): screens underneath stop re-rendering while hidden
// (data still arrives; they catch up when shown again), so a screen sliding in
// never competes with work on the screens behind it, the usual cause of a
// stutter on the first frames of a transition.
const base: StackNavigationOptions = themed(() => ({ headerShown: false, cardStyle: { backgroundColor: colors.white }, freezeOnBlur: true }));

/** The slide: in from the right, the screen underneath shifting left under a dim. */
const slide: StackNavigationOptions = {
  cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
  transitionSpec: { open: timing(transition.open), close: timing(transition.close) },
  gestureEnabled: true,
  gestureDirection: "horizontal",
  cardOverlayEnabled: true,
};

const crossFade: StackNavigationOptions = {
  cardStyleInterpolator: CardStyleInterpolators.forFadeFromCenter,
  transitionSpec: { open: timing(transition.fade), close: timing(transition.fade) },
  cardOverlayEnabled: false,
};

/** Root-stack options for a route: the slide, or a plain cross-fade with reduce motion on. */
export function rootScreenOptions(_routeName: string, reduceMotion: boolean): StackNavigationOptions {
  // The browser preview keeps screen changes instant, as before
  if (Platform.OS === "web") return { ...base, animation: "none" };
  return { ...base, ...(reduceMotion ? crossFade : slide) };
}

/** Steps of a flow inside a section (onboarding, sign-in): the same slide. */
export function flowScreenOptions(reduceMotion: boolean, background: string): StackNavigationOptions {
  const card = { headerShown: false, cardStyle: { backgroundColor: background } };
  if (Platform.OS === "web") return { ...card, animation: "none" };
  return { ...card, ...(reduceMotion ? crossFade : slide) };
}

/** Swapping whole sections (splash -> home, shopping <-> farmer mode): a quick cross-fade. */
export const sectionFade: StackNavigationOptions = Platform.OS === "web" ? {} : crossFade;

/** Sign-in screens rise from the bottom as a modal; drag down to close. */
export function modalRise(reduceMotion: boolean): StackNavigationOptions {
  if (Platform.OS === "web" || reduceMotion) return { presentation: "modal", ...(Platform.OS === "web" ? {} : crossFade) };
  return {
    presentation: "modal",
    cardStyleInterpolator: CardStyleInterpolators.forVerticalIOS,
    transitionSpec: { open: timing(transition.sheetOpen), close: timing(transition.sheetClose, navEase.in) },
    gestureEnabled: true,
    gestureDirection: "vertical",
    cardOverlayEnabled: true,
  };
}

/* ---------- When each screen arrived (used by reveal.tsx) ---------- */

// Route key -> when that screen first appeared. Root-stack screens are noted
// as they mount (below); a nested screen (a tab, a sign-in step) is noted the
// first time anything on it reveals.
const arrivals = new Map<string, number>();

/** When the screen with this route key arrived, noting it now if it's new. */
export function arrivalOf(routeKey: string): number {
  const known = arrivals.get(routeKey);
  if (known !== undefined) return known;
  const now = Date.now();
  // Forget long-gone screens so the map stays small
  if (arrivals.size > 200) arrivals.clear();
  arrivals.set(routeKey, now);
  return now;
}

/** Wraps each root-stack screen (app/_layout.tsx screenLayout) and notes when it arrived. */
export function ScreenMotionLayout({ routeKey, children }: { routeKey: string; children: ReactNode }) {
  useScheme();
  useState(() => arrivalOf(routeKey));
  return <>{children}</>;
}
