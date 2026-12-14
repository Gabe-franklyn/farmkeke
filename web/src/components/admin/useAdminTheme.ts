"use client";

// Switching the Admin Portal between Light, Dark and System (lib/adminTheme.ts).
import { useEffect, useState } from "react";
import { ADMIN_THEME_COOKIE, adminThemeFrom, type AdminTheme } from "@/lib/adminTheme";

const deviceDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

/** Puts the page in the theme: dark for "dark", or for "system" on a device in dark mode. */
function apply(theme: AdminTheme) {
  const root = document.documentElement;
  root.dataset.adminTheme = theme;
  root.toggleAttribute("data-admin-dark", theme === "dark" || (theme === "system" && deviceDark()));
}

/** The staff member's theme, and a setter that remembers it and applies it at once. */
export function useAdminTheme(): { theme: AdminTheme; setTheme: (t: AdminTheme) => void } {
  const [theme, setThemeState] = useState<AdminTheme>(() =>
    typeof document === "undefined" ? "system" : adminThemeFrom(document.documentElement.dataset.adminTheme),
  );

  // "System": follow the device when it switches between light and dark
  useEffect(() => {
    if (theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const follow = () => apply("system");
    media.addEventListener("change", follow);
    return () => media.removeEventListener("change", follow);
  }, [theme]);

  const setTheme = (next: AdminTheme) => {
    document.cookie = `${ADMIN_THEME_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    apply(next);
    setThemeState(next);
  };

  return { theme, setTheme };
}
