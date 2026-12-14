// The Admin Portal's light/dark theme (Dec 2026). Each staff member picks
// Light, Dark or System (follow the device); the choice is a cookie, so the
// server renders the page in the right theme with no flash. The public
// website is always light: the theme only applies to Admin Portal requests,
// which the proxy marks with ADMIN_PAGE_HEADER. The colours themselves are
// token overrides in app/globals.css (html[data-admin-dark]); the switch is
// components/admin/useAdminTheme.ts.

export type AdminTheme = "light" | "dark" | "system";

export const ADMIN_THEME_COOKIE = "farmkeke-admin-theme";
export const ADMIN_PAGE_HEADER = "x-farmkeke-admin-page";

export const adminThemeFrom = (value: string | undefined): AdminTheme =>
  value === "light" || value === "dark" || value === "system" ? value : "system";
