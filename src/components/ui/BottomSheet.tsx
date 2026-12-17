import { useEffect, useState, type ReactNode } from "react";
import { Keyboard, Modal, Platform, Pressable, StyleSheet, View } from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useReduceMotion as useReducedMotion } from "@/lib/useReduceMotion";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { duration, ease, spring } from "@/theme/motion";
import { colors, spacing } from "@/theme/tokens";
import { themed, useScheme } from "@/theme/theme";

type Props = {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  /** Tapping the dimmed background closes the sheet (default true). */
  dismissible?: boolean;
  /** The grab handle at the top (default true). */
  handle?: boolean;
  /** The sheet's height including the bottom inset, when the design fixes it (009: 464). */
  minHeight?: number;
};

/**
 * Bottom sheet (designs 009, 098): canvas fill, 28pt corners, a 50pt handle.
 * Motion (src/theme/motion.ts): it rises from below on a no-wobble spring
 * over a fading dim, and drops away on a quick ease-in. Drag it down by its
 * top strip (sheets with a handle) to close: past a quarter of its height, or with a flick, it
 * closes; otherwise it springs back. Reduce motion: it just fades.
 */
export function BottomSheet({ visible, onClose, children, dismissible = true, handle = true, minHeight }: Props) {
  useScheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(visible);
  const progress = useSharedValue(0);
  // Sheets with a text field rise above the keyboard
  const keyboard = useSharedValue(0);
  useEffect(() => {
    if (!mounted) return;
    const ios = Platform.OS === "ios";
    const show = Keyboard.addListener(ios ? "keyboardWillShow" : "keyboardDidShow", (e) => {
      keyboard.value = withTiming(Math.max(0, e.endCoordinates.height - insets.bottom), { duration: ios ? e.duration || 250 : 160 });
    });
    const hide = Keyboard.addListener(ios ? "keyboardWillHide" : "keyboardDidHide", (e) => {
      keyboard.value = withTiming(0, { duration: ios ? e.duration || 250 : 160 });
    });
    return () => {
      show.remove();
      hide.remove();
      keyboard.value = 0;
    };
  }, [mounted, keyboard, insets.bottom]);

  // The sheet's own height, so it rises from exactly below the screen
  const height = useSharedValue(600);
  // How far the finger has dragged it down
  const drag = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      drag.value = 0;
      progress.value = reduceMotion ? withTiming(1, { duration: duration.fade }) : withSpring(1, spring.sheet);
    } else if (mounted) {
      progress.value = withTiming(0, { duration: reduceMotion ? duration.fade : duration.exit, easing: ease.in }, (finished) => {
        if (finished) runOnJS(setMounted)(false);
      });
    }
  }, [visible, mounted, progress, drag, reduceMotion]);

  const pan = Gesture.Pan()
    .enabled(dismissible)
    .activeOffsetY(8)
    .failOffsetX([-20, 20])
    .onUpdate((e) => {
      drag.value = Math.max(0, e.translationY);
    })
    .onEnd((e) => {
      if (drag.value > height.value * 0.25 || e.velocityY > 900) runOnJS(onClose)();
      else drag.value = withSpring(0, spring.sheet);
    });

  const scrimStyle = useAnimatedStyle(() => ({ opacity: Math.min(progress.value, 1) * (1 - Math.min(drag.value / Math.max(height.value, 1), 1)) }));
  const sheetStyle = useAnimatedStyle(() =>
    reduceMotion
      ? { opacity: progress.value, transform: [{ translateY: drag.value - keyboard.value }] }
      : { transform: [{ translateY: (1 - progress.value) * height.value + drag.value - keyboard.value }] },
  );

  if (!mounted) return null;

  return (
    <Modal transparent visible statusBarTranslucent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrimStyle]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          style={StyleSheet.absoluteFill}
          disabled={!dismissible}
          onPress={onClose}
        />
      </Animated.View>
      <GestureHandlerRootView style={styles.root} pointerEvents="box-none">
        <Animated.View
          accessibilityViewIsModal
          onLayout={(e) => (height.value = e.nativeEvent.layout.height)}
          style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }, minHeight !== undefined && { minHeight }, sheetStyle]}
        >
          {/* The top strip (handle included) drags the sheet down */}
          {handle && (
            <GestureDetector gesture={pan}>
              <View style={styles.grab}>
                <View style={styles.handle} />
              </View>
            </GestureDetector>
          )}
          {children}
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = themed(() => (StyleSheet.create({
  // Design 009 and 098: #081810 at 55%
  scrim: { backgroundColor: "rgba(8, 24, 16, 0.55)" },
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.canvas,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: spacing.screen,
    paddingTop: 10,
    gap: spacing.md,
  },
  root: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  // Full width and taller than the handle, so it's easy to grab; the handle sits where it always did
  grab: { marginHorizontal: -spacing.screen, marginTop: -10, paddingTop: 10, marginBottom: -spacing.md, paddingBottom: spacing.md },
  handle: {
    alignSelf: "center",
    width: 50,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.line,
    marginBottom: 16,
  },
})));
