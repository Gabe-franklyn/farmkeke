// Sets the active scheme from the saved preference (Light, Dark or System)
// and the phone's appearance, and keeps the status bar and the native views
// (pickers, alerts, keyboards) in step. Switching never remounts the tree, so
// navigation, selections and typed input survive a theme change.
import { usePathname } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useLayoutEffect } from "react";
import { Appearance, Platform, useColorScheme } from "react-native";
import { preloadArtwork } from "@/lib/preloadImages";
import { usePrefs } from "@/store/prefs";
import { palettes, setActiveScheme, useScheme, type Scheme } from "./theme";

// The welcome slides and "How will you use Farmkeke?" are photo-led screens
// designed for light only, so they stay light whatever the theme.
const LIGHT_ONLY = new Set(["/welcome", "/get-started"]);

export function useResolvedScheme(): Scheme {
  const preference = usePrefs((s) => s.theme);
  const system = useColorScheme();
  const pathname = usePathname();
  if (LIGHT_ONLY.has(pathname)) return "light";
  if (preference === "light" || preference === "dark") return preference;
  return system === "dark" ? "dark" : "light";
}

export function ThemeController() {
  const preference = usePrefs((s) => s.theme);
  const resolved = useResolvedScheme();
  const scheme = useScheme();

  useLayoutEffect(() => {
    setActiveScheme(resolved);
    // The art for a newly chosen theme, decoded before its screens need it
    void preloadArtwork(resolved);
    // The window behind the screens, seen during transitions and keyboard moves
    void SystemUI.setBackgroundColorAsync(palettes[resolved].canvas).catch(() => {});
  }, [resolved]);

  useLayoutEffect(() => {
    // Native views follow the in-app choice; "unspecified" hands back to the phone.
    if (Platform.OS === "web") return;
    try {
      Appearance.setColorScheme(preference === "system" ? "unspecified" : preference);
    } catch {
      // Older Android versions ignore the override; colours still follow the app.
    }
  }, [preference]);

  return <StatusBar style={scheme === "dark" ? "light" : "dark"} />;
}
