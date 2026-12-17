import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { useFonts } from "expo-font";
import { router, type ErrorBoundaryProps } from "expo-router";
import { Stack } from "expo-router/js-stack";
import { modalRise, rootScreenOptions, ScreenMotionLayout, sectionFade } from "@/components/motion/screenMotion";
import * as SplashScreen from "expo-splash-screen";
import { Info, Refresh } from "@/components/icons";
import { useEffect, useState, type ReactNode } from "react";
import { Linking, Platform, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Button, StatusScreen } from "@/components/ui";
import { ToastHost } from "@/components/feedback/ToastHost";
import { PushManager } from "@/features/push/PushManager";
import { AddToCartSheet } from "@/features/shop/AddToCartSheet";
import { AppGate } from "@/features/system/AppGate";
import { SessionWatcher } from "@/features/system/SessionWatcher";
import { convex, secureTokenStorage } from "@/lib/convex";
import { preloadArtwork, preloadImages, within } from "@/lib/preloadImages";
import { initSentry, reportError } from "@/lib/sentry";
import { useReduceMotion } from "@/lib/useReduceMotion";
import { colors } from "@/theme/tokens";
import { ThemeController } from "@/theme/ThemeController";
import { fontAssets } from "@/theme/typography";
import { WEB_MAX_WIDTH } from "@/theme/useScreenSize";
import { currentScheme, themed, useScheme } from "@/theme/theme";

// Crash reports (audit STORE-04): on only when the build has a Sentry DSN
initSentry();
void SplashScreen.preventAutoHideAsync();
// The splash hands over with a fade, not a cut (motion system)
SplashScreen.setOptions({ duration: 300, fade: true });
// Decode the welcome and sign-up photos, and the redesign artwork for the
// phone's theme, while the splash shows, so illustrated screens appear whole.
// Capped so a slow phone never waits long on the splash.
// On web there is no splash, so the page isn't held: the images warm the
// browser cache in the background instead.
const imagesWork = Promise.all([preloadImages(), preloadArtwork(currentScheme())]).then(() => undefined);
const imagesReady = Platform.OS === "web" ? Promise.resolve() : within(imagesWork, 2500);

export default function RootLayout() {
  useScheme();
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  // Followed live (audit APP-04): with reduce motion on, every screen change is a plain cross-fade
  const reduceMotion = useReduceMotion();
  const [imagesDone, setImagesDone] = useState(Platform.OS === "web");
  useEffect(() => {
    void imagesReady.then(() => setImagesDone(true));
  }, []);
  const ready = (fontsLoaded || fontError !== null) && imagesDone;

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PhoneColumn>
      <SafeAreaProvider>
        <ConvexAuthProvider client={convex} storage={secureTokenStorage}>
          <ThemeController />
          <AppGate>
            <Stack
              // The JS stack, so every screen scales, slides or lifts in and out on both
              // platforms (components/motion/screenMotion.tsx)
              screenOptions={({ route }) => rootScreenOptions(route.name, reduceMotion)}
              screenLayout={({ route, children }) => <ScreenMotionLayout routeKey={route.key}>{children}</ScreenMotionLayout>}
            >
              <Stack.Screen name="index" options={sectionFade} />
              <Stack.Screen name="(shop)" options={sectionFade} />
              <Stack.Screen name="(farm)" options={sectionFade} />
              <Stack.Screen name="(onboarding)" options={sectionFade} />
              <Stack.Screen name="(auth)" options={modalRise(reduceMotion)} />
              {/* After paying or placing, there is no going back into checkout */}
              <Stack.Screen name="order-placed/[checkoutId]" options={{ gestureEnabled: false }} />
            </Stack>
            <SessionWatcher />
            <PushManager />
            {/* M-19 and M-20, opened from any product card or page */}
            <AddToCartSheet />
            <ToastHost />
          </AppGate>
        </ConvexAuthProvider>
      </SafeAreaProvider>
      </PhoneColumn>
    </GestureHandlerRootView>
  );
}

/**
 * Web only: the app is a phone design, so a desktop browser shows it as a
 * centred phone-width column instead of stretching it across the window.
 * Android and iOS render the app directly.
 */
function PhoneColumn({ children }: { children: ReactNode }) {
  useScheme();
  if (Platform.OS !== "web") return children;
  return (
    <View style={webStyles.page}>
      <View style={webStyles.column}>{children}</View>
    </View>
  );
}

const webStyles = themed(() => (StyleSheet.create({
  page: { flex: 1, alignItems: "center", backgroundColor: colors.canvas },
  column: { flex: 1, width: "100%", maxWidth: WEB_MAX_WIDTH, backgroundColor: colors.canvas, overflow: "hidden" },
})));

/** M-S2 Something went wrong: any uncaught error in a screen lands here. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useScheme();
  useEffect(() => reportError(error), [error]);
  return (
    <StatusScreen
      icon={Info}
      tone="error"
      title="Something went wrong"
      message="We couldn't load this page. It isn't anything you did."
      actions={
        <>
          <Button label="Try again" icon={Refresh} fullWidth onPress={() => void retry()} />
          <Button
            label="Go to Home"
            variant="ghost"
            fullWidth
            onPress={() => {
              router.replace("/home");
              void retry();
            }}
          />
          <Button
            label="Contact support"
            variant="ghost"
            fullWidth
            onPress={() => void Linking.openURL("mailto:support@farmkeke.com")}
          />
        </>
      }
    />
  );
}
