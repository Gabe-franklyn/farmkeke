# Farmkeke pre-launch audit: full report (Phases 1 to 7)

- **Date:** 9 December 2026.
- **Code audited:** `main` at `ee502f3`, pulled from GitHub at the start of the audit.
- **Changes made:** none to the app, website, backend or configuration. The only new files are the reports in `docs/audit-2026-12/`.
- **Phase detail:**
  - `01-project-map-and-baseline.md`
  - `02-backend-and-security.md`
  - this file (Phases 3 to 7, and the consolidated findings)

## How to read this report

- **Verified** means checked by running something (a build, a test, a live request) or by reading the exact code path.
- **Risk** means a likely problem that couldn't be proven here.
- **Cannot verify** means no access: production settings and data, real phones, the store consoles.
- **No percentages.** None are given, because most user journeys could not be run on a real phone in this environment, and a number would suggest more certainty than exists.

### What could and couldn't be tested

| Could test | Couldn't test |
| --- | --- |
| Typechecks, the 119 backend tests, Android and iOS bundles, the website production build and lint | Running the app on a phone or emulator (none attached) |
| Every backend function's access checks, by reading the code | Production settings (read-only to this session; auto mode refused the request) |
| The live website: HTTPS, redirects, headers, robots, sitemap, page status and speed | Production data (whether real farms and products exist) |
| The final Android manifest and iOS Info.plist the build will produce | Paystack, Termii, Resend and push delivery end to end |
| Whether the deployed backend matches the code | App Store Connect and Play Console state |

---

## 1. Executive summary

Farmkeke is well built. The code is typed throughout and the backend has 119 passing tests. Access control is done on the server and done carefully, and payments are checked against Paystack before money is counted. Most remaining work is configuration and store paperwork, not code.

Five things block launch:

1. **Free orders if the payment key is ever missing (SEC-04).** The "Pay now (test)" button switches on automatically whenever production has no Paystack secret key. Code fix, small.
2. **Farmers can't delete their account (STORE-01).** Both stores require in-app deletion for every account type. Code fix, medium, needs your decisions.
3. **Production configuration is unconfirmed (CFG-01).** Live Paystack key, webhook, Termii sender, Resend domain, push keys. You confirm these in the dashboards.
4. **iOS permission texts that Apple flags, and Android permissions Google flags (STORE-02, STORE-03).** Small configuration fix.
5. **No crash reporting (STORE-04).** After launch you would not know when or why the app crashes. Needs your yes to add a service.

The website is live and healthy. Its sitemap and robots.txt send search engines to `http://farmkeke.com`, while the site actually serves `https://www.farmkeke.com` (WEB-01).

## 2. Overall readiness

| Platform | Readiness | Why |
| --- | --- | --- |
| Backend | Nearly ready | Strong access control, payments and tests. Needs SEC-04, the production settings confirmed (CFG-01), and a decision on SMS abuse (SEC-05) |
| Mobile app | Not ready for submission | Builds cleanly, but: farmer deletion is missing (STORE-01), permission strings need fixing (STORE-02, STORE-03), there is no crash reporting, push keys aren't uploaded, store listings and reviewer accounts aren't prepared, and no full test has been done on real iPhones and Androids |
| Admin Portal | Ready, with minor issues | Staff auth and permissions are strong, and actions are audited. Some dashboard totals are capped (ADM-01). Layout on tablets and phones was not tested in a browser here |
| Website | Live; fixes needed for SEO and launch | HTTPS and headers are good, legal pages are complete, there is a cookie notice, and pages load in about 0.5–1.3 s. Fix the sitemap address (WEB-01) and add store links at launch (WEB-02) |

---

## 3. Mobile app audit (Phase 3)

### Verified working (code and build level)

- **Structure:** 114 screens on expo-router.
- **Error screen:** a root error boundary shows a "Something went wrong" screen with retry, instead of crashing.
- **Offline:** an offline banner, using NetInfo.
- **Developer screens:** `/dev` screens redirect home in release builds.
- **Sessions:** kept in the phone's secure store (Keychain or Keystore).
- **Permissions requested at runtime:** only foreground location, camera, and notifications (from the primer on Home). Location can be skipped by choosing an area by hand (`choose-area`), which Apple expects.
- **Auth journeys exist end to end in code:**
  - shopper email sign-up, sign-in, forgot and reset password, change email or password, delete account;
  - farmer phone code, PIN, and Forgot PIN.
- **No leftovers:** no TODOs, placeholder text or stray logging in app code.
- **Accessibility:** buttons and links generally carry accessibility roles and labels (212 annotations across 153 pressables).
- **The build reads the right backend per profile:**
  - `preview`: dev;
  - `investor` and `production`: production.

### Findings

| ID | Severity | Finding | Recommended fix | Category |
| --- | --- | --- | --- | --- |
| STORE-01 | Critical | Farmers (phone and PIN, no email) can't delete their account. Deletion requires an email password, and no farmer screen offers it. Deleting also leaves a farm live | Farmer "Delete account" confirmed by PIN (`confirmItsYou`); close the farm after open orders finish; cover farmers on the website deletion page | Your decision, then code |
| APP-01 | High | No full journey has been run on real devices in this audit (sign-up, order, pay, accept, deliver, review, refund, push) | Run the manual test plan in section 16 on one Android and one iPhone against production with live keys | Manual testing |
| APP-02 | High | Push notifications are unproven end to end. Android needs the FCM V1 key on EAS; iOS needs an APNs key | Upload both, then send a test order and check the banner with the app open, in the background and closed | External |
| APP-03 | Low | Links in emails and texts open the website, not the app (no universal links or App Links) | Add `associatedDomains` and `intentFilters`, plus the `.well-known` files on farmkeke.com | Can fix after launch |
| APP-04 | Low | Changing the phone's reduce-motion setting needs an app restart (known) | Read the setting live | Can fix |
| SEC-11 | Low | The unfinished checkout (name, phone, address) is saved unencrypted on the phone | Acceptable; noted only | None |

## 4. Admin Portal audit (Phase 4)

### Verified

- **Staff access needs all of:**
  - an approved staff record;
  - a password plus an emailed code (valid 12 hours);
  - a role holding the permission.
- **Every admin function checks this on the server:** 138 admin functions, all checked.
- **Staff can't change their own role or switch off their own access.** Only the Founder can grant staff- or role-management powers, and Founders can only be made from the backend.
- **80 sensitive actions write to the audit log,** and each requires a reason.
- **Exports** are permission-checked and capped.
- **Production hosting:**
  - the portal lives on `admin.farmkeke.com` (live, 200);
  - it is marked `noindex` and never cached;
  - its robots.txt blocks crawlers;
  - `farmkeke.com/admin` redirects to it.
- **The website's copy of the backend's function list matches the deployed backend exactly** (0 argument differences across 371 functions).

### Findings

| ID | Severity | Finding | Recommended fix | Category |
| --- | --- | --- | --- | --- |
| ADM-01 | Low | Dashboard totals quietly stop counting past fixed limits: 5,000 orders a week, 500 orders per status, 1,000 farms, 2,000 live listings. They read low at scale without saying so | Keep running counters (the app already has `lib/counters.ts`), or show "500+" | Can fix (P3) |
| ADM-02 | Medium | Layout on tablet and phone widths was not checked in a browser in this audit | Open each portal section at 390 px and 768 px | Manual testing |
| ADM-03 | Low | The website's backend return types are written by hand (`web/src/convex/returns/*`), so a backend change could leave the website reading a field that no longer exists, without a type error | Import the backend's generated types directly, now that the source is in the repo | Architectural (P3) |

## 5. Website audit (Phase 5, including live checks)

### Verified live on 9 Dec 2026

- **HTTPS and redirects:** `http://` redirects to `https://`, and `farmkeke.com` redirects to `www.farmkeke.com`.
- **Security headers on www:** HSTS (2 years, subdomains), frame blocking, nosniff, a referrer policy and a permissions policy.
- **Pages:** 15 public pages return 200, with time to first byte between 0.5 and 1.3 s. Unknown pages return a proper 404. `/pickup-locations` redirects to `/how-it-works` (a retired feature).
- **Search basics:** a title and description are present, and robots.txt keeps private pages (cart, checkout, account, sign-in) out of search.
- **Legal:**
  - seven legal documents, identical in the app and on the website;
  - the privacy policy covers what is collected, who it is shared with (Paystack, Termii, Resend, Convex, Expo), retention periods, NDPA rights and a Data Protection Officer contact;
  - the cookie policy says only essential storage is used and no analytics or ads, which matches the code (no analytics scripts), and there is a cookie notice.
- **Code safety:** the only raw HTML is escaped JSON-LD and QR codes.

### Findings

| ID | Severity | Finding | Recommended fix | Category |
| --- | --- | --- | --- | --- |
| WEB-01 | High | The live `robots.txt` says `Host: http://farmkeke.com` and `Sitemap: http://farmkeke.com/sitemap.xml`, and all 31 sitemap entries are `http://farmkeke.com/...`. Each one goes through two redirects to `https://www.farmkeke.com`. Search engines see the site's own address as insecure and not the canonical one. Cause: Vercel's `NEXT_PUBLIC_SITE_URL` is set to `http://farmkeke.com` | Choose one main address. Either set `NEXT_PUBLIC_SITE_URL=https://www.farmkeke.com`, or make the apex `farmkeke.com` primary in Vercel's domain settings (it matches emails and the backend's `WEBSITE_URL`). Then redeploy | External (Vercel), your choice of address |
| WEB-02 | High at launch | "Get the app" says "Coming soon", with no store links | Add App Store and Play links the day the apps are live | Code, at launch |
| WEB-03 | Cannot verify | The live shop's static page lists no products. Products may load after the page opens, and production data can't be read here | Make sure real farms and products in at least one live area are on production before launch, including for app reviewers | You |
| WEB-04 | Medium | No canonical link tag was found on the home page | Add canonical URLs through Next metadata (after WEB-01) | Can fix |
| SEC-09 | Low | The security policy doesn't restrict scripts (defence in depth for the Admin Portal session) | Nonce-based `script-src` | Can fix (P3), test on a preview first |
| WEB-06 | Medium | The local website build stops with a Next.js security notice. Installed here: 16.4.2. Locked and deployed: 16.4.6, which `npm audit` doesn't flag. Next.js 16.5.1 (7 Dec) is the newest release | Run `npm ci` in `web/` to match the lockfile. Separately, decide whether to upgrade to 16.5.x after testing on a Vercel preview (Next.js suggests `next upgrade --agent=security`, which changes the project, so it needs your approval) | Can fix, with your approval |
| WEB-05 | Cannot verify | Browser coverage (Safari, Firefox, older Android Chrome) and accessibility with a screen reader were not tested | Manual pass | Manual testing |

## 6. Backend and database audit (Phase 2)

### Verified

- **Deployments:**
  - all 282 functions in the code exist on dev and production;
  - the two deployments expose the same 372 entries.
- **Indexes:** every database read uses an index. There are no `.collect()` calls and no in-code `.filter()` on queries.
- **Order timers:** run by scheduled jobs, with cron safety nets: expiry, reminders, unconfirmed and overdue orders, abandoned checkouts, Paystack subaccount sync, stuck refunds, throttle pruning, waiting deletions.
- **Payments:**
  - amounts come from the server's checkout total;
  - webhooks are HMAC-verified;
  - every charge is re-verified with Paystack;
  - wrong amounts become "mismatch" for staff;
  - settling is idempotent.

### Findings

| ID | Severity | Finding | Fix | Category |
| --- | --- | --- | --- | --- |
| SEC-04 | Critical | Test payment step switches on when the key is missing | Opt-in only (`PAYMENTS_TEST_STEP=true`), plus a red warning in Admin → Platform when the key is missing or a test key | Can fix |
| CFG-01 | High until confirmed | Production settings couldn't be read | You check the names (section 14) | You |
| X-01 | Decision | The 2-day auto-close also closes paid delivery orders never sent out, marking them "delivered" | Auto-close only orders that reached "out for delivery"; alert staff about the rest | Your decision |
| PERF-01 | Medium | A farm's lifetime earnings total reads only its latest 2,000 ledger entries, so busy farms (about 1,000 orders and up) would see wrong totals | Keep running totals on the farm | Can fix (P2) |
| SEC-07 | Low | A rejected upload isn't really deleted (the error undoes the delete) | Return an error instead of throwing, or SEC-08's clean-up | Can fix |
| SEC-08 | Low | Uploads that are never used are never cleaned up | Daily clean-up job | Architectural (P3) |
| SEC-10 | Low | Rate-limit rows are never pruned | Add them to the daily prune | Can fix |

## 7. Security audit (Phases 1 and 2)

| ID | Severity | Finding | Fix | Category |
| --- | --- | --- | --- | --- |
| SEC-04 | Critical | See above | | Can fix |
| SEC-05 | High | Anyone can request sign-up codes for any Nigerian number. The limits are 5 per number per hour and 300 per hour shared by everyone. A script could cost about ₦50,000 a day in texts and, worse, use up the shared 300 so no real farmer can sign up or reset a PIN | Per-device and per-session limits; a staff alert above a threshold; a separate allowance for Forgot PIN on existing farmer numbers; a bot check only if abuse appears | Your decision |
| SEC-06 | Medium | Guest accounts are unlimited, so per-user limits can be sidestepped. A script could flood farms with fake unpaid delivery orders, or fill file storage | Require a verified phone or email before a guest's delivery order reaches the farm, or cap new-guest orders per farm | Your decision |
| SEC-01 | Medium | 15 known dependency advisories in the app, 2 on the website. Mostly build tools; the shipped ones are low real-world risk | Update `convex`, `expo` and `expo-router` patch releases when fixed. Never `npm audit fix --force` (it breaks Convex) | Can fix, with a rebuild |
| SEC-02 | Medium | Dev secret values were printed into this session's local log when listing dev settings | Give production its own Resend and Termii keys. Rotate dev's if they are shared with production | You |
| SEC-03 | Low | Dev has no text delivery-report settings, and dev emails link to the live site | Acceptable for dev | None |
| SEC-07 to SEC-11 | Low | Upload clean-up, script policy, rate-limit pruning, unencrypted checkout draft | See sections 5 and 6 | P3 |

**Checked and found sound:**
- no committed secrets;
- `.gitignore` covers env files and keys;
- sessions are re-checked on every call;
- no identity is taken from the client;
- password and PIN lockouts;
- codes hashed and hidden in logs;
- rate limits on payments, bank lookups, orders, chat, support and uploads;
- the Founder setup is internal-only;
- webhooks are verified;
- no SQL, and escaped HTML;
- tokens kept in secure storage.

## 8. UI/UX audit (Phase 6)

**Verified from code and the live site:**
- one brand system: the forest and lime palette, the wordmark and the Inter and Montserrat fonts in the app;
- the same legal text everywhere;
- the website's "What you need" list matches the app's farmer sign-up;
- loading skeletons match the Home layout;
- empty and error states exist (root error screen, offline banner).

**Cannot verify without devices and a browser:**
- spacing on small and large phones;
- the keyboard covering fields on specific Android phones;
- portal layouts at tablet width;
- screen-reader order.

| ID | Severity | Finding | Fix |
| --- | --- | --- | --- |
| UX-01 | Medium | No real-device visual pass since the 22 Nov corrections were built | Section 16 manual pass on a small Android (about 360 dp wide), a large Android, an iPhone SE-size and an iPhone Pro Max |
| UX-02 | Low | Favicon: the wordmark can't be read at 16 px (open from earlier) | Send a small version of the mark, or keep as is |

No redesigns are proposed.

## 9. Performance audit (Phase 6)

| ID | Severity | Finding | Fix |
| --- | --- | --- | --- |
| PERF-01 | Medium | Farm earnings totals are capped at 2,000 ledger entries (above) | Running totals |
| PERF-02 | Low | The admin dashboard and money pages re-read thousands of records live; each new order re-runs them for every open dashboard. Fine at launch, but costs grow with volume | Counters, or Convex's aggregate component, later |
| PERF-03 | Low | The hourly order sweep reads up to about 2,000 orders | Fine until volumes are much higher |
| PERF-04 | Info | Live website time to first byte is 0.5–1.3 s; the home page HTML is 167 KB | Acceptable |
| PERF-05 | Info | App images: photos 1.6 MB and illustrations 1.2 MB in the bundle; the largest website image is the hero screenshot | Acceptable. The onboarding photos were already resized on 22 Nov |

**Scalability.** Convex scales the database and functions automatically, and every query is indexed and bounded. The likely pressure points as users grow:

- the capped totals (ADM-01, PERF-01);
- the SMS and guest abuse paths (SEC-05, SEC-06);
- Convex plan limits on function calls and bandwidth. The investor cost report already includes Convex Pro.

## 10. App Store and Google Play compliance

The final configuration was checked with `npx expo config --type introspect`.

| ID | Severity | Store | Finding | Fix | Category |
| --- | --- | --- | --- | --- | --- |
| STORE-01 | Critical | Both | Farmer accounts can't be deleted in the app (above) | Above | Your decision, then code |
| STORE-02 | High | Apple | The iOS build declares permission texts the app never uses, with generic wording Apple rejects (guideline 5.1.1): Face ID ("Allow $(PRODUCT_NAME) to access your Face ID biometric data"), "Always" location (two keys), and Motion. They come from library defaults (expo-secure-store, expo-location and one more) | Switch these off in the `app.json` plugin settings, then re-check with introspect | Can fix |
| STORE-03 | Medium | Google | The Android build asks for `SYSTEM_ALERT_WINDOW`, `READ_EXTERNAL_STORAGE` and `WRITE_EXTERNAL_STORAGE`, which the app doesn't need. Play flags storage and overlay permissions and asks for declarations | Add them to `android.blockedPermissions` (as `RECORD_AUDIO` already is) | Can fix |
| STORE-04 | High | Both | No crash reporting in the app or on the website | Add Sentry (free tier; a new dependency) or similar | Your decision |
| STORE-05 | High | Both | Reviewer access: Apple reviewers are usually outside Nigeria. They need a shopper login, a farmer login (phone and PIN, no text needed), and real products in an area they can pick by hand. An empty shop risks rejection as "incomplete" (guideline 2.1) | Prepare the accounts and data on production; explain "choose your area" in the review notes | You |
| STORE-06 | High | Both | Store listings: screenshots (iPhone 6.9" and 6.5", Android phone), descriptions, keywords, support and privacy URLs, content rating, Apple App Privacy and Google Data safety forms. Collected data: name, phone, email, address, precise location, photos, push token, purchase history. Shared with Paystack, Termii and Resend | Prepare them in the consoles | You |
| STORE-07 | Medium | Google | If the Play account is a personal one, Google needs a 14-day closed test with 12 testers before production | Start it as early as possible, or use an organisation (D-U-N-S) account | You |
| STORE-08 | Medium | Both | `eas.json` submit settings are empty. Apple needs the App Store Connect app ID; Google needs a service-account key | Fill in at first submission (no secrets in git) | You |
| STORE-09 | Info | Apple | The push entitlement says `development` in config. EAS switches it to production when signing for the store | Check on the first TestFlight build | Verify |
| STORE-10 | Low | Apple | Privacy manifest: Expo's libraries include their own, but Apple can still email "missing API reason" warnings after upload | Read the upload email and add reasons if asked | Verify |

**Verified fine:**
- IDs: `com.farmkeke.app` on both platforms.
- Versioning: version 1.0.0, build numbers managed by EAS (`appVersionSource: remote`, `autoIncrement` on production).
- Icons: 1024 px, fully opaque. Android adaptive and monochrome icons, a 512 px Play icon, a splash screen and a notification icon are all present.
- iOS: the encryption declaration is set, and iPad is off.
- Payments: physical goods are paid through Paystack, so in-app purchase rules don't apply.
- Sign in with Apple: not required, since there are no third-party logins.
- Legal: privacy policy and terms in the app and on the web.
- Debug screens: removed from release builds.

## 11. Missing features and incomplete implementations

1. Farmer account deletion and closing a farm (STORE-01).
2. Crash reporting (STORE-04).
3. Universal and App Links (APP-03).
4. Store links on the website (WEB-02).
5. A clean-up job for unused uploads (SEC-08).
6. Running totals for farm earnings and the admin dashboard (PERF-01, ADM-01).

Every feature visible in the app, website and portal has a matching backend function, as checked against the deployed function list. No mock or sample data is used outside the `/dev` screens and `seed:sampleAreas`, which are dev-only.

## 12. Bugs and functional failures

| ID | Type | Bug |
| --- | --- | --- |
| SEC-04 | Verified (code path) | Missing key means free orders |
| STORE-01 | Verified (code path) | Farmers can't delete their account; deleting doesn't close the farm |
| WEB-01 | Verified (live) | Sitemap and robots point to `http://farmkeke.com` |
| PERF-01 | Verified (code) | Lifetime earnings wrong past 2,000 ledger entries |
| ADM-01 | Verified (code) | Dashboard totals capped silently |
| SEC-07 | Verified (code) | Rejected uploads stay in storage |
| APP-04 | Known | Reduce-motion change needs a restart |
| X-01 | Behaviour to confirm | Never-dispatched orders auto-close as delivered |

No crashes, type errors or failing tests were found. See section 16 for build results.

## 13. Recommended fixes and how each would be done

Nothing below will be changed without your approval.

| Fix | What changes | Files | Could affect | How it's tested |
| --- | --- | --- | --- | --- |
| SEC-04 | The test step turns on only with `PAYMENTS_TEST_STEP=true`; Admin → Platform warns when the key is missing or `sk_test` | `convex/lib/paystack.ts`, `convex/admin/platform.ts`, the portal Platform page, tests | Dev checkout until you set `PAYMENTS_TEST_STEP=true` on dev | Backend suite, plus a new test that a missing key refuses `markPaidTest` |
| STORE-02, STORE-03 | Plugin options switch off the Face ID, "Always" location and Motion texts; `blockedPermissions` gets the three Android permissions | `app.json` | Nothing the app uses (it never asks for these) | Introspect before and after; Android and iOS bundles; a check on device that location, camera and photos still work |
| STORE-01 | Farmer "Delete account" with PIN; the farm closes after open orders; the website deletion page mentions farmers | `convex/account.ts`, `convex/accountsInternal.ts`, a farm settings screen, `web/.../account/delete` | Farm listings, payouts, reviews (per your decisions) | New backend tests (open order, debt, no orders); manual run on a phone |
| SEC-05 | Per-device limit, staff alert, separate Forgot PIN allowance | `convex/phoneAuth.ts`, staff notifications | Farmer sign-up | Backend tests for each limit |
| X-01 | Auto-close only `out_for_delivery`; staff alert for older ones | `convex/orders/system.ts`, test | Order timers | `after-sale.test.ts` updated |
| PERF-01, ADM-01, SEC-10 | Running totals; prune limits | `convex/earnings.ts`, `convex/admin/dashboard.ts`, crons | Totals shown to farms and staff | Tests comparing totals |
| WEB-04 | Canonical tags | `web/src/app/layout.tsx` metadata | SEO only | Build, then view source |
| WEB-01 | No code; Vercel env or domain setting | — | — | Fetch the live robots and sitemap |

## 14. External dependencies and configuration required

- **Convex production:**
  - set and confirm `JWT_PRIVATE_KEY`, `JWKS`, `SITE_URL`, `WEBSITE_URL`, `AUTH_RESEND_KEY`, `AUTH_EMAIL_FROM`, `EMAIL_REPLY_TO`, `PAYSTACK_SECRET_KEY` (live), `PAYSTACK_PUBLIC_KEY`, `TERMII_API_KEY`, `TERMII_SENDER_ID`, `TERMII_CHANNEL`, `TERMII_WEBHOOK_KEY`, `ADMIN_URL`;
  - make sure `PAYMENTS_TEST_STEP` and `AUTH_DEV_LOG_EMAILS` are **not** set.
- **Paystack:**
  - live key;
  - webhook `https://abundant-ram-87.convex.site/paystack/webhook`;
  - one real low-value payment and refund;
  - keep a balance for refunds.
- **Termii:**
  - production key different from dev;
  - approved sender ID, registered with MTN;
  - delivery-report webhook.
- **Resend:** farmkeke.com verified; real `support@` and `privacy@` inboxes.
- **Push:** FCM V1 key on EAS (Android); APNs key (iOS).
- **Vercel:** `NEXT_PUBLIC_CONVEX_URL` (production), `NEXT_PUBLIC_SITE_URL` (fix WEB-01), the admin host.
- **Optional:** Google Maps key for Android maps.
- **Stores:** Apple Developer and Google Play accounts, App Store Connect app record, Play service account, listings, privacy forms, reviewer accounts.
- **Starting data on production:**
  - categories and units;
  - the Founder;
  - real areas and delivery prices;
  - riders;
  - real farms and products.

## 15. Decisions needed from you

1. **STORE-01:** when a farmer deletes their account, what happens to the farm's reviews, its payout history and any money it owes? (Suggested: reviews stay with the farm name removed, records are kept as the law requires, and deletion is refused while money is owed.)
2. **SEC-05:** approve per-device limits plus a staff alert and a Forgot PIN allowance? Add a bot check now or only if abused?
3. **SEC-06:** should a guest's delivery order need a verified phone or email before it reaches the farm?
4. **X-01:** auto-close only orders that were sent out?
5. **STORE-04:** add Sentry (free tier, new dependency) for crash reports?
6. **WEB-01:** main address `farmkeke.com` or `www.farmkeke.com`?
7. **SEC-09:** tighten the website script policy now or after launch?
8. **UX-02:** favicon at 16 px: a small mark, or keep it?

## 16. Final pre-launch checklist

### Build and test results (9 Dec 2026)

| Check | Result |
| --- | --- |
| App typecheck | Pass |
| Backend typecheck | Pass |
| Website typecheck | Pass |
| Backend tests | 119 of 119 pass |
| Android and iOS bundle (`expo export`) | Pass: Android 6.0 MB and iOS 5.8 MB Hermes bundles |
| Website production build (`next build`) | Compiled, and all 115 pages generated. The command then stopped with a Next.js "known security vulnerability" notice, because this computer's installed Next.js is 16.4.2 while the lockfile (what Vercel installs) pins 16.4.6. See WEB-06 |
| Website lint (`eslint src`) | Pass: 0 errors, 2 warnings (one `<img>` tag, one unused type) |

### Manual test plan on real devices (one Android, one iPhone, production with live keys)

1. Fresh install: onboarding, location allowed and refused, choose area by hand.
2. Shopper: sign up by email, verify, sign out and back in, forgot and reset password.
3. Browse, search, product page, add to cart.
4. Pickup order: pay by card, then the farm accepts.
5. Delivery order: the farm accepts, the bill arrives (text), pay.
6. Farmer: sign up by phone code, set a PIN, apply (photos, bank account), staff approve, add a listing, staff approve the listing.
7. Farmer accepts an order; push arrives with the app open, in the background and closed.
8. Staff: mark "out for delivery" and "delivered" in Dispatch; the shopper taps "It's arrived".
9. Pickup: the farmer scans the shopper's code (optional step).
10. Problem report, then refund from the Admin Portal; check the refund in Paystack.
11. Chat (shopper to farm), with a photo.
12. Edit the profile photo; change email and password; farmer changes bank account (text arrives).
13. Delete account: as a shopper, and as a farmer once STORE-01 is fixed.
14. Airplane mode in the middle of a task: the offline banner shows, and the app recovers.
15. Small and large screens, the keyboard on every form, and large text sizes.
16. The website: the same shopper journey, and the Admin Portal on a tablet and a phone.

### P0 to P3 action plan

| Priority | Items |
| --- | --- |
| **P0: before launch** | SEC-04; STORE-01; CFG-01 (production settings confirmed, live Paystack and webhook, Termii sender, Resend domain); STORE-02; push keys (APP-02); reviewer accounts and production data (STORE-05, WEB-03); store listings and privacy forms (STORE-06) |
| **P1: launch blockers or serious risks** | SEC-05; STORE-04 (crash reporting); STORE-03; WEB-01; WEB-02 at launch; X-01; the full real-device test (APP-01, UX-01); STORE-07 (closed test, if a personal account) |
| **P2: before launch where practical** | WEB-06 (Next.js version); SEC-06; PERF-01; WEB-04; SEC-01 (dependency patches); SEC-02 (separate production keys); ADM-02 and WEB-05 manual checks; STORE-08 |
| **P3: after launch** | APP-03 (universal links); SEC-07 and SEC-08 (upload clean-up); SEC-09 (script policy); SEC-10; ADM-01 and PERF-02 (counters); ADM-03 (shared types); APP-04; UX-02 |

### Recommended order

1. **Today (no code):**
   - confirm the production settings (CFG-01) and fix the Vercel site address (WEB-01);
   - upload the FCM key;
   - start the Play closed test if needed.
2. **Code batch 1** (small, approve together): SEC-04, STORE-02, STORE-03, WEB-04. Then rebuild.
3. **Your decisions, then code batch 2:** STORE-01, SEC-05, X-01, and STORE-04 if approved.
4. **Data:** production farms, products, areas, reviewer accounts.
5. **Full manual test** on devices (above), with live Paystack: one real payment and refund.
6. **Listings and privacy forms**, then submit to TestFlight and Play internal testing, then review.
7. **Launch day:** store links on the website (WEB-02).
8. **After launch:** P3 items, and patch dependencies as fixes are released.
