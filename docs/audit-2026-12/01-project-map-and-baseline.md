# Pre-launch audit, Phase 1: project map and baseline

Date: 9 Dec 2026. Code audited: `main` at `ee502f3` (pulled from GitHub at the start of the audit).
Nothing in the codebase was changed. The only local difference is a line-ending change in `convex/_generated/api.d.ts`.

## Audit phases

| Phase | Scope | Status |
| --- | --- | --- |
| 1 | Project map, automated baseline (typechecks, tests, dependency audit, deployment parity) | Done (this file) |
| 2 | Backend and security: authorization on every public function, payments and webhooks, uploads, rate limits, secrets, production configuration | Next |
| 3 | Mobile app: every route, auth and recovery, orders, push, permissions, offline, store configuration | |
| 4 | Admin Portal: staff auth, roles, every module's backend action, audit log | |
| 5 | Public website: every page, live HTTPS/SEO/links/legal checks on farmkeke.com | |
| 6 | Cross-platform consistency, performance and scalability | |
| 7 | Final report (16 sections), readiness per platform, P0 to P3 plan | |

Each phase writes its findings to this folder. Finding IDs are prefixed by area: BE, SEC, APP, ADM, WEB, X (cross-platform), PERF, STORE.

## 1. Repositories and applications

There is one Git repository (`github.com`, branch `main`) containing:

| Part | Folder | Stack |
| --- | --- | --- |
| Mobile app (shoppers and farmers in one app) | `app/` (114 route files), `src/` (159 files) | Expo SDK 57, React Native 0.86.3, React 19.2.3, expo-router 57 (JS stack), Reanimated 4.5, Zustand, react-hook-form + zod, TypeScript 6.0 |
| Public website and shop | `web/src/app/(site)`, `(shop)`, `(checkout)`, `(account)`, `(focus)` (51 pages) | Next.js 16.4.6, React 19.3, Tailwind 4, motion, Leaflet (OpenStreetMap) |
| Admin Portal | `web/src/app/admin` (48 pages) | Same Next.js app, under `/admin` |
| Backend | `convex/` (108 files, 282 functions) | Convex 1.46, `@convex-dev/auth`, `@convex-dev/rate-limiter`, Lucia 3.2.2 (staff sessions) |
| Backend tests | `convex-tests/` (17 files) | vitest 5 + convex-test |
| Docs | `docs/`, `farmkeke-docs/` | Specs, earlier audits, launch guides |

The app and the website both talk to the same Convex backend. The website is hosted on Vercel and the app is built by EAS (owner `9inelabs`, project ID present).

## 2. Backend services and deployments

| Environment | Convex deployment | Used by |
| --- | --- | --- |
| Development | `incredible-wolf-877` (eu-west-1) | Local dev, EAS `preview` builds |
| Production | `abundant-ram-87` | EAS `investor` and `production` builds, farmkeke.com |

Convex provides the database, server functions, file storage (photos, documents), scheduled jobs (crons for order timers, Paystack subaccount setup) and HTTP endpoints (Paystack and Termii webhooks, auth).

## 3. External integrations

| Service | Used for | Where |
| --- | --- | --- |
| Paystack | Card and bank payments, split payments to farm subaccounts, refunds, webhook | `convex/payments/*`, `convex/lib/paystack.ts`, `convex/http.ts` |
| Termii | SMS: phone codes and the 4 allowed text events, delivery reports | `convex/lib/sms.ts`, `convex/texts.ts`, `convex/http.ts` |
| Resend | Emails (auth codes, password reset, receipts, staff) | `convex/lib/email.ts`, `convex/lib/emails.ts` |
| Expo Push (FCM on Android, APNs on iOS) | Push notifications | `convex/notifications/deliver.ts`, `src/features/push/*` |
| Google Maps (Android only, optional key) / Apple Maps | Map pins | `react-native-maps`, `app.config.js` |
| OpenStreetMap via Leaflet | Website maps | `web/` |
| Vercel | Website and Admin Portal hosting | |
| EAS (Expo Application Services) | App builds and store submission | `eas.json` |

## 4. Automated baseline results

| Check | Command | Result |
| --- | --- | --- |
| App typecheck | `npx tsc --noEmit` | Pass (0 errors) |
| Backend typecheck | `npx tsc --noEmit -p convex` | Pass |
| Website typecheck | `cd web && npx tsc --noEmit` | Pass |
| Backend tests | `npm.cmd test` in `convex-tests` | 119 of 119 pass, 17 files |
| Backend deployed? | `npx convex function-spec` (dev and `--prod`), compared with the repo's exported functions | All 282 repo functions exist on both dev and production, and the two deployments have the same 372 entries. Function bodies can't be compared this way, so a deploy of the latest code is likely but not proven |
| App dependencies | `npm audit --omit=dev` | 15 advisories: 1 critical, 9 high, 4 moderate, 1 low (see SEC-01) |
| Website dependencies | `cd web && npm audit --omit=dev` | 2 high, both `ws` via `convex` (see SEC-01) |
| Committed secrets | Pattern search for Paystack, Resend and Termii keys | None found. Only placeholders such as `sk_test_…` in docs |
| `.gitignore` | Read | Covers `.env*`, `google-services.json`, signing keys and Firebase service accounts |
| Dev-only screens | `app/dev/_layout.tsx` | Release builds redirect every `/dev` route home |

Not run in this phase, and planned for later phases: Android and iOS bundle exports, `next build`, the website lint, and browser checks of the live site.

## 5. Findings so far

### SEC-01: Known-vulnerable dependencies (Medium)

- **Platform:** app build tooling, app runtime, website.
- **Detail:** the critical (`cross-spawn`) and most high-severity advisories are in build-time tooling (Expo CLI, Metro, terser, image-size), not code shipped to phones. Those that do ship:
  - `ws` inside the `convex` client, a denial-of-service through pong frames. The client only connects to Convex's own servers, so practical risk is low;
  - `decode-uri-component` and `query-string` inside `expo-router`, a denial-of-service through malformed links. At worst a crafted link freezes the app on one phone.
- **Why it matters:** store reviewers don't check this, but security reviews and investors may.
- **Recommendation:** don't run `npm audit fix --force`, which would downgrade `convex` to 1.31.7 and break the app. Update `convex`, `expo` and `expo-router` to their latest patch releases when they ship fixes, and recheck.
- **Complexity:** low. **Impact of the fix:** needs a fresh build and a full test run.

### SEC-02: Development secrets were printed into this session's local log (Medium)

- **Platform:** dev backend (`incredible-wolf-877`).
- **Detail:** asking Convex for the dev deployment's environment variable names returned their values too. They were not repeated or sent anywhere, but they now sit in this Claude Code session's transcript on this computer. They include the Resend API key, the Termii API key, the Paystack test keys and the dev auth signing key.
- **Why it matters:**
  - if the Resend or Termii key on dev is the same one used on production, anyone with this log could send email or texts as Farmkeke;
  - the Termii key was already found in a session log once (18 Nov report).
- **Recommendation:**
  - give production its own Resend and Termii keys, different from dev;
  - rotate the dev Resend and Termii keys if they are shared with production;
  - Paystack test keys and the dev auth key carry no real money or users, so rotating them is optional.
- **Complexity:** low, done by you in the Resend, Termii and Convex dashboards.

### SEC-03: Dev deployment configuration gaps (Low, dev only)

- **Detail:** dev has no `TERMII_CHANNEL` or `TERMII_WEBHOOK_KEY`, so text delivery reports can't reach dev. Dev's `WEBSITE_URL` points at the live farmkeke.com, so dev emails link to the live site.
- **Recommendation:** acceptable for dev. Production is checked in Phase 2.

## 6. Limitations in this phase

- **Production settings:** the production environment variables could not be listed. The deployment is read-only to this session, and auto mode refused the request. Phase 2 will need you to confirm, from the Convex dashboard (Production, Settings, Environment Variables), which of these names exist. Send names only, never values:
  - `JWT_PRIVATE_KEY`, `JWKS`, `SITE_URL`, `WEBSITE_URL`;
  - `AUTH_RESEND_KEY`, `AUTH_EMAIL_FROM`, `EMAIL_REPLY_TO`;
  - `TERMII_API_KEY`, `TERMII_SENDER_ID`, `TERMII_CHANNEL`, `TERMII_WEBHOOK_KEY`, `TERMII_BASE_URL`;
  - `PAYSTACK_SECRET_KEY` (and whether it is `sk_live`), `PAYSTACK_PUBLIC_KEY`.
- **Builds:** no device or emulator is attached, so phone testing is limited to bundling and the web preview.
