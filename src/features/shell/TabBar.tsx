// The floating tab bar of the redesign (shopper 014–018, farmer 067–071):
// a 66pt pill 15pt from the screen edges, a soft selection behind the current
// tab, 22pt line icons and 11pt labels. One design on both platforms.
// Motion (src/theme/motion.ts): the selection fades in behind the new tab,
// its icon changes colour and does a small pop, a pressed tab shrinks a touch,
// and a badge pops when its count changes.
import { useEffect, useRef } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from "react-native-reanimated";
import { Pop } from "@/components/motion/feedback";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { IconComponent } from "@/components/icons";
import { T } from "@/components/design/primitives";
import { DAccount, DCard, DCart, DCategories, DChart, DHome, DLeaf, DOrders, DStore } from "@/components/icons/design";
import { keyFeedback } from "@/lib/haptics";
import { duration, ease, spring } from "@/theme/motion";
import { fonts } from "@/theme/typography";
import { useTheme } from "@/theme/theme";

type TabMeta = { label: string; icon: IconComponent };

const ICONS: Record<string, TabMeta> = {
  home: { label: "Home", icon: DHome },
  categories: { label: "Categories", icon: DCategories },
  cart: { label: "Cart", icon: DCart },
  orders: { label: "Orders", icon: DOrders },
  account: { label: "Account", icon: DAccount },
  dashboard: { label: "Dashboard", icon: DChart },
  sales: { label: "Orders", icon: DOrders },
  listings: { label: "Listings", icon: DLeaf },
  earnings: { label: "Earnings", icon: DCard },
  farm: { label: "Farm", icon: DStore },
};

const SPRING = { ...spring.press, reduceMotion: ReduceMotion.System } as const;
const PRESS = { duration: 90, easing: ease.out, reduceMotion: ReduceMotion.System } as const;
const TAP = { duration: duration.tap, easing: ease.out, reduceMotion: ReduceMotion.System } as const;

type Route = { key: string; name: string };
type Props = {
  state: { index: number; routes: Route[] };
  navigation: { emit: (e: { type: "tabPress"; target: string; canPreventDefault: true }) => { defaultPrevented: boolean }; navigate: (name: string) => void };
  badges?: Partial<Record<string, number>>;
};

export function TabBar({ state, navigation, badges = {} }: Props) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const routes = state.routes.filter((r) => ICONS[r.name] !== undefined);
  const active = routes.findIndex((r) => r.key === state.routes[state.index]?.key);
  const press = (route: Route, focused: boolean) => {
    const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
    if (!focused && !event.defaultPrevented) {
      keyFeedback();
      navigation.navigate(route.name);
    }
  };
  return (
    // 1pt above the home indicator area, as on the reference frames
    <View style={[styles.wrap, { backgroundColor: c.canvas, paddingBottom: Math.max(insets.bottom + 1, 12) }]}>
      <View accessibilityRole="tablist" style={[styles.bar, { backgroundColor: c.subtle, borderColor: c.rule }]}>
        {routes.map((route, i) => (
          <Tab
            key={route.key}
            meta={ICONS[route.name]!}
            focused={i === active}
            badge={badges[route.name]}
            onPress={() => press(route, i === active)}
          />
        ))}
      </View>
    </View>
  );
}

function Tab({ meta, focused, badge, onPress }: { meta: TabMeta; focused: boolean; badge: number | undefined; onPress: () => void }) {
  const { c } = useTheme();
  const scale = useSharedValue(1);
  const iconScale = useSharedValue(1);
  const on = useSharedValue(focused ? 1 : 0);
  const was = useRef(focused);
  useEffect(() => {
    on.value = withTiming(focused ? 1 : 0, TAP);
    // Becoming the current tab: the icon pops a little and settles
    if (focused && !was.current) iconScale.value = withSequence(withTiming(1.14, { ...TAP, duration: 110 }), withSpring(1, { ...spring.settle, reduceMotion: ReduceMotion.System }));
    was.current = focused;
  }, [focused, on, iconScale]);
  const lift = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const pill = useAnimatedStyle(() => ({ opacity: on.value }));
  const icon = useAnimatedStyle(() => ({ transform: [{ scale: iconScale.value }] }));
  const onIcon = useAnimatedStyle(() => ({ opacity: on.value }));
  const tint = focused ? c.accent : c.secondary;
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={badge ? `${meta.label}, ${badge} items` : meta.label}
      onPress={onPress}
      onPressIn={() => (scale.value = withTiming(0.92, PRESS))}
      onPressOut={() => (scale.value = withSpring(1, SPRING))}
      style={styles.tab}
    >
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.pill, { backgroundColor: c.selection }, pill]} />
      <Animated.View style={[styles.inner, lift]}>
        <Animated.View style={icon}>
          <meta.icon size={22} color={c.secondary} />
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, onIcon]}>
            <meta.icon size={22} color={c.accent} />
          </Animated.View>
          <Badge count={badge} />
        </Animated.View>
        <T size={11} weight={600} lh={15} color={tint} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.15} style={styles.label}>
          {meta.label}
        </T>
      </Animated.View>
    </Pressable>
  );
}

function Badge({ count }: { count: number | undefined }) {
  const { c } = useTheme();
  if (count === undefined || count <= 0) return null;
  return (
    <Pop trigger={count} style={styles.badgeSlot}>
      <View pointerEvents="none" style={[styles.badge, { backgroundColor: c.action, borderColor: c.subtle }]}>
        <T size={9.5} weight={700} lh={11} ls={0} color={c.onAction} maxFontSizeMultiplier={1}>
          {count > 99 ? "99+" : String(count)}
        </T>
      </View>
    </Pop>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 15, paddingTop: 8 },
  bar: { height: 66, borderRadius: 33, borderWidth: 1, flexDirection: "row", alignItems: "center", paddingHorizontal: 7 },
  tab: { flex: 1, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center" },
  inner: { alignItems: "center", paddingTop: 1 },
  label: { marginTop: 6, fontFamily: fonts.semibold },
  pill: { borderRadius: 28 },
  badgeSlot: { position: "absolute", top: -6, left: 13 },
  badge: {
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    paddingHorizontal: 4,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
});
