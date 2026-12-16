// Light and dark themes for the Dec 2026 redesign (Farmkeke-Design handoff,
// Handoff/Design-system.json). Each theme is an exact pair from the design
// layers, not an inverted palette.
//
// The active scheme is a small external store: the root layout's
// ThemeController sets it from the saved preference (Light, Dark or System) and
// the phone's appearance. Components that read colours call useTheme() or
// useScheme() so they re-render when it changes, and module-level style sheets
// are wrapped in themed() so they resolve to the active scheme when read.
import { useSyncExternalStore } from "react";
import { Appearance } from "react-native";

export type Scheme = "light" | "dark";

/** The semantic tokens of the redesign. Pairs come from the light and dark layer files. */
export type Palette = {
  /** Screen background */
  canvas: string;
  /** Primary text and strong icons */
  text: string;
  /** Secondary text, helper text, quiet icons */
  secondary: string;
  /** Dividers and field borders */
  rule: string;
  /** Raised cards, fields and round header buttons */
  card: string;
  /** Soft fills: segmented tracks, icon wells, chips */
  soft: string;
  /** Selected rows and chips */
  selection: string;
  /** Links, active labels and accent icons */
  accent: string;
  /** Primary action fill */
  action: string;
  /** Text and icons on the primary action */
  onAction: string;
  /** Faint fill for nested panels */
  subtle: string;
  /** Avatar and thumbnail wells on cards */
  deep: string;
  /** Amber notice fill and its text */
  warning: string;
  gold: string;
  /** Errors and destructive actions */
  danger: string;
  /** Success marks (paid, delivered) */
  success: string;
  successSoft: string;
  dangerSoft: string;
  info: string;
  infoSoft: string;
  /** Bottom-sheet scrim */
  scrim: string;
  /** Placeholder text in fields */
  placeholder: string;
};

/**
 * Status cards (order placed, order details, dashboard) keep their dark
 * surface in both themes, so these are fixed.
 */
export const statusCard = {
  surface: "#142F24",
  text: "#F2F7EC",
  accent: "#C4E78D",
  muted: "rgba(242, 247, 236, 0.72)",
  rule: "rgba(242, 247, 236, 0.18)",
} as const;

export const palettes: Record<Scheme, Palette> = {
  light: {
    canvas: "#FFFEF9",
    text: "#132E20",
    secondary: "#56675D",
    rule: "#DCE3DA",
    card: "#FFFFFF",
    soft: "#F1F4EC",
    selection: "#EBF4D9",
    accent: "#2B5B34",
    action: "#1E3B16",
    onAction: "#FFFFFF",
    subtle: "#F7F8F3",
    deep: "#193B2B",
    warning: "#FCF2DC",
    gold: "#825319",
    danger: "#A22F23",
    success: "#2B5B34",
    successSoft: "#EBF4D9",
    dangerSoft: "#FBEAE7",
    info: "#1D5FA8",
    infoSoft: "#E8F0FA",
    scrim: "rgba(19, 46, 32, 0.55)",
    placeholder: "#56675D",
  },
  dark: {
    canvas: "#0E1B17",
    text: "#FAF7EB",
    secondary: "#B0BFB5",
    rule: "#354A41",
    card: "#172820",
    soft: "#192D24",
    selection: "#283E29",
    accent: "#A9D654",
    action: "#A9D654",
    onAction: "#1E3B16",
    subtle: "#1F3028",
    deep: "#213B2E",
    warning: "#392D1F",
    gold: "#F3C479",
    danger: "#FFACA1",
    success: "#A9D654",
    successSoft: "#283E29",
    dangerSoft: "#3A2220",
    info: "#9CC7F5",
    infoSoft: "#1C2E3E",
    scrim: "rgba(0, 0, 0, 0.62)",
    placeholder: "#B0BFB5",
  },
};

// ---- active scheme store ----

let current: Scheme = Appearance.getColorScheme() === "dark" ? "dark" : "light";
const listeners = new Set<() => void>();

export function currentScheme(): Scheme {
  return current;
}

/** Called by ThemeController only. */
export function setActiveScheme(scheme: Scheme) {
  if (scheme === current) return;
  current = scheme;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The active scheme; re-renders the caller when it changes. */
export function useScheme(): Scheme {
  return useSyncExternalStore(subscribe, currentScheme, currentScheme);
}

/** The active palette; re-renders the caller when the scheme changes. */
export function useTheme(): { scheme: Scheme; dark: boolean; c: Palette } {
  const scheme = useScheme();
  return { scheme, dark: scheme === "dark", c: palettes[scheme] };
}

/**
 * A value built from theme colours at module level (usually a StyleSheet),
 * resolved for the active scheme each time it is read. The factory runs once
 * per scheme. Components that read it must re-render on a scheme change
 * (call useScheme or useTheme), which every screen does.
 */
export function themed<T extends object>(factory: () => T): T {
  const cache: Partial<Record<Scheme, T>> = {};
  const resolve = (): T => (cache[current] ??= factory());
  return new Proxy({} as T, {
    get: (_target, prop) => Reflect.get(resolve(), prop),
    has: (_target, prop) => Reflect.has(resolve(), prop),
    ownKeys: () => Reflect.ownKeys(resolve()),
    getOwnPropertyDescriptor: (_target, prop) => {
      const descriptor = Reflect.getOwnPropertyDescriptor(resolve(), prop);
      return descriptor === undefined ? undefined : { ...descriptor, configurable: true };
    },
  });
}

/** Pick a value per scheme: pick({ light: a, dark: b }). */
export function pick<T>(values: Record<Scheme, T>): T {
  return values[current];
}
