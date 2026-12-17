// The phone's "reduce motion" setting, kept live (audit APP-04, 9 Dec 2026).
// Reanimated's useReducedMotion reads it once when the app starts, so turning
// the setting on or off needed a restart; this follows every change. One
// subscription for the whole app (Dec 2026 motion system), so the many
// animated pieces on a screen don't each add a listener.
import { useSyncExternalStore } from "react";
import { AccessibilityInfo } from "react-native";

let reduce = false;
const listeners = new Set<() => void>();
let started = false;

function start() {
  if (started) return;
  started = true;
  const set = (on: boolean) => {
    if (on === reduce) return;
    reduce = on;
    listeners.forEach((listener) => listener());
  };
  AccessibilityInfo.isReduceMotionEnabled().then(set, () => undefined);
  AccessibilityInfo.addEventListener("reduceMotionChanged", set);
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Whether Reduce motion is on right now (for code outside components). */
export function reduceMotionNow(): boolean {
  start();
  return reduce;
}

/** Whether Reduce motion is on; re-renders when the setting changes. */
export function useReduceMotion(): boolean {
  return useSyncExternalStore(subscribe, reduceMotionNow, reduceMotionNow);
}
