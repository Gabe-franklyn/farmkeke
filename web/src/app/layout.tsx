import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { cookies, headers } from "next/headers";
import { AreaPicker } from "@/components/area/AreaPicker";
import { SessionKeeper } from "@/components/account/SessionKeeper";
import { MiniCart } from "@/components/cart/MiniCart";
import { Providers } from "@/components/providers/Providers";
import { ConnectionStatus } from "@/components/system/ConnectionStatus";
import { CookieBanner } from "@/components/system/CookieBanner";
import { MaintenanceGate } from "@/components/system/MaintenanceGate";
import { SiteOnly } from "@/components/system/SiteOnly";
import { ADMIN_PAGE_HEADER, ADMIN_THEME_COOKIE, adminThemeFrom } from "@/lib/adminTheme";
import { SITE_URL } from "@/lib/siteUrl";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-inter", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-jakarta", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Audit WEB-04: every page's canonical address is its own path on the main
  // site address (https://farmkeke.com); pages with their own canonical keep it.
  alternates: { canonical: "./" },
  title: {
    default: "Farmkeke · From the farm directly to your home",
    template: "%s · Farmkeke",
  },
  description:
    "Buy fresh produce straight from verified Nigerian farmers. Delivery or pickup, and you pay only once the farm accepts your order.",
  applicationName: "Farmkeke",
  openGraph: {
    type: "website",
    siteName: "Farmkeke",
    locale: "en_NG",
  },
  // The share picture is app/opengraph-image.tsx
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#1E3B16",
  width: "device-width",
  initialScale: 1,
};

// Audit SEC-09 (strict script policy, src/proxy.ts): each request carries a
// fresh nonce that Next.js adds to its scripts, which only works when the page
// is rendered for that request, not prerendered at build time. Reading the
// request here makes every page render per request; `instant = false` lets
// this layout wait for the request instead of shipping a prerendered shell.
// Data marked "use cache" (shop listings, the footer) stays cached.
export const instant = false;

const SYSTEM_THEME_SCRIPT =
  "try{if(matchMedia('(prefers-color-scheme: dark)').matches)document.documentElement.setAttribute('data-admin-dark','')}catch(e){}";

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const requestHeaders = await headers();
  // Admin Portal pages: the staff member's light/dark choice, rendered here so
  // a dark page never flashes white (lib/adminTheme.ts); the public site is always light
  const adminTheme =
    requestHeaders.get(ADMIN_PAGE_HEADER) === "1" ? adminThemeFrom((await cookies()).get(ADMIN_THEME_COOKIE)?.value) : undefined;
  return (
    <html
      lang="en-NG"
      className={`${inter.variable} ${jakarta.variable}`}
      data-admin-theme={adminTheme}
      data-admin-dark={adminTheme === "dark" ? "" : undefined}
      // The "System" script below may add data-admin-dark before React loads
      suppressHydrationWarning
    >
      <head>
        {adminTheme === "system" ? (
          // Before the first paint: dark if the device is in dark mode. Carries
          // this request's nonce, as the script policy requires (src/proxy.ts).
          <script nonce={requestHeaders.get("x-nonce") ?? undefined} dangerouslySetInnerHTML={{ __html: SYSTEM_THEME_SCRIPT }} />
        ) : null}
      </head>
      <body>
        <a
          href="#main"
          className="sr-only-focusable fixed top-3 left-3 z-[100] rounded-xl bg-forest px-4 py-3 font-semibold text-white"
        >
          Skip to main content
        </a>
        <Providers>
          {children}
          <SiteOnly>
            <MiniCart />
            <AreaPicker />
            <CookieBanner />
            <MaintenanceGate />
          </SiteOnly>
          <ConnectionStatus />
          <SessionKeeper />
        </Providers>
      </body>
    </html>
  );
}
