// Top-to-bottom content reveals (Dec 2026 motion system, src/theme/motion.ts).
// When a screen first appears, its sections fade in and rise 14pt in order:
// header, hero, cards, lists, buttons; 45 ms apart, the last starting by
// 300 ms. It happens once per screen: content that refreshes, a screen you
// come back to, or list rows scrolled into view don't animate again. Content
// that turns up later (data loading in after a skeleton) fades in quickly
// instead of re-running the sequence. Reduce motion turns every reveal into
// a quick fade. Taps work while content is still revealing.
import { Children, isValidElement, useContext, useState, type ReactElement, type ReactNode } from "react";
import { Platform, StyleSheet, type CellRendererProps, type StyleProp, type ViewStyle } from "react-native";
import Animated, { FadeIn, Keyframe, ReduceMotion } from "react-native-reanimated";
import { NavigationRouteContext } from "expo-router/react-navigation";
import { reduceMotionNow } from "@/lib/useReduceMotion";
import { duration, ease, reveal, revealDelay } from "@/theme/motion";
import { arrivalOf } from "./screenMotion";

/** A quick fade, for late content and for Reduce motion. */
function fadeIn(delay = 0) {
  return FadeIn.duration(duration.fade).delay(delay).reduceMotion(ReduceMotion.Never);
}

/** The reveal for the item at `index` (0 = top), plus an optional choreographed delay. */
export function revealIn(index: number, extraDelay = 0) {
  const delay = Math.min(revealDelay(index) + extraDelay, 400);
  if (reduceMotionNow()) return fadeIn();
  // In a browser, Reanimated pins an element at its first measured position and
  // size once an animation with custom starting values ends, so anything that
  // later grows overlaps what's below it. The browser therefore just fades.
  if (Platform.OS === "web") return FadeIn.duration(duration.reveal).delay(delay).reduceMotion(ReduceMotion.Never);
  return new Keyframe({
    0: { opacity: 0, transform: [{ translateY: reveal.rise }] },
    100: { opacity: 1, transform: [{ translateY: 0 }], easing: ease.out },
  })
    .duration(duration.reveal)
    .delay(delay)
    .reduceMotion(ReduceMotion.Never);
}

type When = "with-screen" | "late" | "never";

/**
 * How content mounting now should appear, decided once when it first mounts:
 * with its screen's first appearance (the staggered reveal), late (a quick
 * fade), or not at all (a list row far down, scrolled into view).
 */
function useRevealWhen(index: number, list: boolean, choreographed: boolean): When {
  const route = useContext(NavigationRouteContext);
  const [when] = useState<When>(() => {
    if (choreographed) return "with-screen";
    const withScreen = !route || Date.now() - arrivalOf(route.key) <= reveal.window;
    if (list && index >= reveal.listItems) return "never";
    return withScreen ? "with-screen" : "late";
  });
  return when;
}

function entering(when: When, index: number, delay: number) {
  if (when === "never") return undefined;
  if (when === "late") return fadeIn();
  return revealIn(index, delay);
}

/** One block, revealed in its place in the screen's top-to-bottom order. */
export function Reveal({
  index = 0,
  delay = 0,
  style,
  pointerEvents,
  children,
}: {
  /** Its place from the top of the screen (0 = first). */
  index?: number;
  /** An extra delay for a choreographed sequence (a success tick, then its text); always plays. */
  delay?: number;
  style?: StyleProp<ViewStyle>;
  /** "none" lets touches pass through decorative content. */
  pointerEvents?: "auto" | "none" | "box-none" | "box-only";
  children: ReactNode;
}) {
  const when = useRevealWhen(index, false, delay > 0);
  return (
    <Animated.View entering={entering(when, index, delay)} style={style} pointerEvents={pointerEvents}>
      {children}
    </Animated.View>
  );
}

/**
 * A row of a list (FlatList renderItem, mapped rows). The first eight stagger
 * in with the screen (or fade in, if they arrive after it); rows further down,
 * and rows scrolled into view later, just appear.
 */
export function RevealItem({ index, offset = 0, style, children }: { index: number; offset?: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const when = useRevealWhen(index, true, false);
  return (
    <Animated.View entering={entering(when, index + offset, 0)} style={style}>
      {children}
    </Animated.View>
  );
}

/**
 * The wrapper a child needs so wrapping it doesn't change the layout: it
 * carries the child's flex and self-alignment (spacers keep pushing content
 * down). Absolutely positioned children aren't wrapped at all.
 */
function wrapping(child: ReactNode): { wrap: boolean; style?: ViewStyle } {
  if (!isValidElement(child)) return { wrap: true };
  const flat = StyleSheet.flatten((child as ReactElement<{ style?: StyleProp<ViewStyle> }>).props.style) ?? {};
  if (flat.position === "absolute") return { wrap: false };
  const style: ViewStyle = {};
  if (flat.flex !== undefined) style.flex = flat.flex;
  if (flat.flexGrow !== undefined) style.flexGrow = flat.flexGrow;
  if (flat.flexShrink !== undefined) style.flexShrink = flat.flexShrink;
  if (flat.alignSelf !== undefined) style.alignSelf = flat.alignSelf;
  if (flat.marginTop === "auto") style.marginTop = "auto";
  return { wrap: true, style: Object.keys(style).length > 0 ? style : undefined };
}

/**
 * Reveals each direct child in turn, from `from` (its first child's place on
 * the screen). Use for vertical stacks of content; each child is wrapped in
 * its own animated view that keeps the child's flex and alignment.
 */
export function Stagger({
  children,
  delay = 0,
  from = 0,
  itemStyle,
}: {
  children: ReactNode;
  delay?: number;
  from?: number;
  /** Style for the view wrapped around each child (e.g. to keep children centred or stretched). */
  itemStyle?: StyleProp<ViewStyle>;
}) {
  const when = useRevealWhen(from, false, delay > 0);
  // toArray already drops null, undefined and booleans.
  const items = Children.toArray(children);
  return (
    <>
      {items.map((child, i) => {
        const key = isValidElement(child) && child.key != null ? child.key : i;
        const { wrap, style } = wrapping(child);
        if (!wrap) return child;
        return (
          <Animated.View key={key} entering={entering(when, from + i, delay)} style={[style, itemStyle]}>
            {child}
          </Animated.View>
        );
      })}
    </>
  );
}

/** How many items Stagger will reveal for these children (to place what comes after). */
export function countItems(children: ReactNode): number {
  return Children.toArray(children).length;
}

/**
 * A FlatList cell that reveals with the screen: pass as the list's
 * `CellRendererComponent`. The first eight rows stagger in after the header;
 * rows further down, and rows scrolled into view later, just appear. The
 * list's own props (layout measuring) pass straight through.
 */
export function RevealCell<T>({ index, style, children, onLayout }: CellRendererProps<T>) {
  const when = useRevealWhen(index, true, false);
  return (
    <Animated.View onLayout={onLayout} entering={entering(when, index + 1, 0)} style={style}>
      {children}
    </Animated.View>
  );
}
