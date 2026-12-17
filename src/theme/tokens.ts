// Design tokens. Colours come from the Dec 2026 redesign (theme.ts); spacing,
// radii and sizes are shared by every screen. Avoid raw values in components.
import { PixelRatio } from "react-native";

import { currentScheme, palettes, statusCard, type Scheme } from "./theme";

type LegacyColors = {
  forest: string;
  forestDeep: string;
  forestMid: string;
  onForest: string;
  lime: string;
  tint: string;
  limeInk: string;
  white: string;
  ink: string;
  inkSoft: string;
  inkMuted: string;
  forestFaint: string;
  line: string;
  lineStrong: string;
  placeholder: string;
  surfaceMuted: string;
  surfaceSoft: string;
  canvas: string;
  stepperTrack: string;
  scrim: string;
  cardFill: string;
  success: string;
  error: string;
  danger: string;
  info: string;
  infoSoft: string;
  pending: string;
  pendingInk: string;
  badge: string;
  successSoft: string;
  errorSoft: string;
  pendingSoft: string;
  /** Text and icons on a `forest` fill */
  onForestFill: string;
};

// The original token names, mapped onto the redesign's light and dark
// palettes (theme.ts). `colors` always reads the active scheme, so a style
// built inside themed() or during render follows the theme.
function legacy(scheme: Scheme): LegacyColors {
  const p = palettes[scheme];
  const dark = scheme === "dark";
  return {
    forest: p.action,
    forestDeep: statusCard.surface,
    forestMid: "#193B2B",
    onForest: statusCard.muted,
    lime: "#A9D654",
    tint: p.selection,
    limeInk: p.accent,
    white: p.card,
    ink: p.text,
    inkSoft: p.secondary,
    inkMuted: p.secondary,
    forestFaint: dark ? "rgba(250, 247, 235, 0.3)" : "rgba(19, 46, 32, 0.3)",
    line: p.rule,
    lineStrong: p.rule,
    placeholder: p.rule,
    surfaceMuted: p.subtle,
    surfaceSoft: p.soft,
    canvas: p.canvas,
    stepperTrack: p.soft,
    scrim: p.scrim,
    cardFill: p.card,
    success: p.success,
    error: p.danger,
    danger: p.danger,
    info: p.info,
    infoSoft: p.infoSoft,
    pending: p.gold,
    pendingInk: p.gold,
    badge: dark ? "#FF6B5E" : "#C3301F",
    successSoft: p.successSoft,
    errorSoft: p.dangerSoft,
    pendingSoft: p.warning,
    onForestFill: p.onAction,
  };
}

const legacyByScheme: Record<Scheme, LegacyColors> = { light: legacy("light"), dark: legacy("dark") };

export const colors: Readonly<LegacyColors> = new Proxy({} as LegacyColors, {
  get: (_target, prop) => Reflect.get(legacyByScheme[currentScheme()], prop),
  ownKeys: () => Reflect.ownKeys(legacyByScheme[currentScheme()]),
  getOwnPropertyDescriptor: (_target, prop) => {
    const d = Reflect.getOwnPropertyDescriptor(legacyByScheme[currentScheme()], prop);
    return d === undefined ? undefined : { ...d, configurable: true };
  },
});

export const spacing = {
  xxs: 4,
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  // Horizontal screen margin in every Figma frame
  screen: 20,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  // Buttons and input fields
  control: 17,
  pill: 999,
} as const;

// Borders sit on whole device pixels. Half-point lines (the Figma hairlines)
// fall between pixels on most Android screens and draw faint and broken, so
// the thin line is 1pt and the strong one is 1.5pt rounded to the pixel grid.
export const borders = {
  hairline: 1,
  strong: PixelRatio.roundToNearestPixel(1.5),
} as const;

export const sizes = {
  buttonHeight: 42,
  buttonHeightLarge: 48,
  inputHeight: 50,
  searchHeight: 46,
  chipHeight: 32,
  categoryTile: 56,
  addButton: 28,
  tabBarHeight: 58,
  headerIconHit: 44,
} as const;

// Motion tokens from the Farmkeke Design System (PRD): ease-out by default.
// The full motion system (curves, springs, reveals) is src/theme/motion.ts.
export const motion = {
  fast: 150,
  base: 250,
  slow: 320,
} as const;

export const shadow = {
  // Soft lift for floating controls (tab bar, sheets, photo badges)
  raised: {
    shadowColor: "#1A1A1A",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
} as const;
