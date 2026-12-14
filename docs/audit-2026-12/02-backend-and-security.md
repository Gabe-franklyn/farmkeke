# Pre-launch audit, Phase 2: backend and security

Date: 9 Dec 2026. Code: `main` at `ee502f3`. Nothing was changed.

## How this was checked

- Every one of the 282 public backend functions was scanned for an authorization call. 71 had none directly. Each of those was then read by hand. Every one is either:
  - meant to be public (catalog, shop, reviews, areas, app settings); or
  - checks access through a helper: `ownOrder`, `ownListing`, `viewerFarm`, `editableApplication`, `partyDispute`, `ownTicket`, `moderate`, `decide`, `confirmItsYou`, `verifyCurrentPassword`; or
  - an action that checks access in the internal function it calls first: `cards.forget`, `checkout.openAttempts`, `admin.payments.staffCheck`.
- Also read:
  - the auth helpers;
  - the sign-in providers and lockouts;
  - the Paystack and Termii webhooks;
  - the HTML pages the backend serves;
  - upload validation, rate limits, crons, staff permissions and the audit log;
  - how the app stores tokens;
  - the website's security headers and admin-host proxy.
- Limitation: these are code reads, plus the 119 passing backend tests (which include `security.test.ts`). No attack was run against dev or production.

## What is sound (verified in code)

- **Sessions.** Every check confirms the session still exists, so a password reset, block or deletion signs other devices out at once.
- **Staff access:**
  - needs an approved staff record, an emailed code within 12 hours, and a role that includes the permission;
  - staff can't change their own role or access;
  - only the Founder can grant staff- or role-management powers, and Founders are only made from the backend;
  - 80 audited admin actions each require a reason.
- **No identity is taken from the client.** Ownership always comes from the session, never from an argument.
- **Payments:**
  - the amount is taken from the server's checkout total;
  - Paystack webhooks need a valid HMAC-SHA512 signature;
  - every charge is re-checked with Paystack;
  - a wrong amount or currency becomes a "mismatch" for staff, not a paid order;
  - settling is idempotent.
- **Guessing limits:**
  - password sign-in has an hourly failed-attempt limit;
  - farmer PINs lock;
  - phone codes count wrong tries and expire after 10 minutes;
  - codes are stored hashed and hidden in the text log.
- **Rate limits** cover: payment starts, bank lookups, order placing, chat and support messages, every upload-link mutation, reset emails and phone codes.
- **Uploads:**
  - photos only (no SVG), up to 10 MB;
  - every upload link needs a signed-in user, and staff uploads need a staff permission.
- **No injection risk in the backend:**
  - Convex has no SQL;
  - the served HTML pages escape everything they echo;
  - the website's only raw-HTML spots are escaped JSON-LD and QR code SVGs.
- **App tokens** are kept in the phone's secure store (Keychain or Keystore).
- **Logging codes or emails** only happens when `AUTH_DEV_LOG_EMAILS=true` is set on purpose.
- **Website headers:**
  - no framing (clickjacking);
  - HSTS, nosniff, a referrer policy and a permissions policy;
  - the Admin Portal is `no-store` and `noindex`, on its own host in production.
- **Founder setup** (`admin/setup:createFounder`) is internal and can't be called from outside.

## Findings

### SEC-04: The free "Pay now (test)" step switches on whenever the payment key is missing (Critical, P0)

- **Platform:** backend, app, website.
- **Files:** `convex/lib/paystack.ts` (`testStepOn`), `convex/payments/checkout.ts` (`markPaidTest`), `src/features/checkout/PayFlow.tsx`, `web/src/app/(focus)/checkout/pay/[checkoutId]/PayView.tsx`.
- **Problem:** test mode is on whenever `PAYSTACK_SECRET_KEY` is absent. If production is ever missing the key (not set yet, removed, or a typo in the name), every shopper sees "Pay now (test)", which marks orders paid without any money. Farms would then prepare and hand over food that was never paid for. A test key (`sk_test_…`) on production has the same effect, because test cards always succeed.
- **Why it matters:** direct financial loss, and it fails silently.
- **Recommended fix:**
  - **(a)** the test step runs only when `PAYMENTS_TEST_STEP=true` is set on purpose, so a missing key means "payments unavailable" instead of free orders;
  - **(b)** the Admin Portal's Platform page shows a red warning when the key is missing or is a test key;
  - **(c)** `PAYMENTS_TEST_STEP=true` is set on dev, so dev keeps working.
- **Affects:** the dev setup (one env var) and `split.test.ts`/`flow.test.ts`, which use the test step.
- **Testing:** the backend suite, plus a new test that a missing key refuses `markPaidTest`.
- **Complexity:** low. **Category:** can fix directly (one env var for you).

### STORE-01: Farmers can't delete their account, and deleting doesn't close a farm (Critical, P0 for both stores)

- **Platform:** app, backend.
- **Files:**
  - `convex/account.ts` (`deleteAccount`): requires an email and password;
  - `convex/accountsInternal.ts` (`deleteUserData`);
  - the delete links live only in the shopper screens `app/(shop)/account.tsx` and `app/settings/login-details.tsx`.
- **Problem:**
  - farmers sign in with a phone number and PIN and have no email, so `verifyCurrentPassword` refuses them;
  - no farmer screen offers deletion;
  - the deletion code handles no farms, listings or Paystack subaccounts, so a user who owns a farm would leave it live and selling.
- **Why it matters:** Apple (guideline 5.1.1(v)) and Google Play both require any account made in the app to be deletable from inside it. Google Play also needs a web page for deletion requests. Farmers are a large, reviewable account type, so this is a likely rejection.
- **Recommended fix:**
  - add "Delete account" to the farmer settings;
  - confirm with the PIN through the existing `confirmItsYou`;
  - on deletion, close the farm: pause listings, keep order and money records as the law requires, and stop subaccount payouts after open orders finish, using the existing "waiting for orders" path;
  - extend the website's `/account/delete` page (or a help page) to cover farmers.
- **Category:** needs your decision. What happens to a farm's reviews, its payout history and any debt?
- **Complexity:** medium. **Testing:** new backend tests (farmer with an open order, without one, with a debt), and a manual run on a phone.

### SEC-05: Phone-code texts can be abused to run up Termii costs and block farmer sign-ups (High, P1)

- **Files:** `convex/phoneAuth.ts` (`sendCode`, `issueCode`).
- **Problem:** anyone can ask for a code for any Nigerian number without signing in. The limits are 5 per number per hour, and 300 per hour for everyone together.
- **Why it matters:** a script rotating numbers can send about 300 texts an hour, roughly 7,200 a day at about ₦6–8 each. Worse, once the shared 300 is used up, no real farmer can get a code for the rest of the hour. That's an easy way to stop all farmer sign-ups and Forgot PIN.
- **Options:**
  - **(a)** require a guest session (the app always has one) and limit codes per session and per device. Cheap, but a determined attacker can make new sessions;
  - **(b)** add a bot check (Cloudflare Turnstile, free) before codes are sent. This is a new dependency and needs a web view in the app;
  - **(c)** alert staff when the hourly total passes, say, 50, and keep a separate allowance for Forgot PIN on existing farmer numbers, so an attack can't lock out existing farmers.
- **Recommendation:** (a) and (c) now; (b) only if abuse appears.
- **Category:** needs your decision.

### SEC-06: Guest accounts are unlimited, so per-user limits can be sidestepped (Medium, P2)

- **Files:** `convex/auth.ts` (Anonymous provider), `convex/checkout.ts` (`place:<user>` 20/hour), `convex/chat.ts`, `convex/disputes.ts` upload links.
- **Problem:** each new guest session is a new user with fresh limits. A script could:
  - place many unpaid delivery orders, which farms are asked to accept before the shopper pays, flooding farmers with fake orders and alerts;
  - request many upload links and fill file storage.
- **Options:**
  - cap unpaid orders per farm from brand-new guests;
  - ask for a verified phone or email before a guest's delivery order reaches the farm;
  - limit guest-session creation.
- **Category:** needs your decision (it changes the guest checkout).

### SEC-07: A rejected upload isn't actually deleted (Low, P3, known)

- **File:** `convex/lib/uploads.ts` (`validateImageUpload`).
- **Problem:** it deletes the file and then throws an error. The error undoes the whole mutation, including the delete, so non-photo or oversized files stay in storage.
- **Fix:** handled by SEC-08's clean-up job, or by making callers return an error instead of throwing.
- **Category:** can fix directly.

### SEC-08: Uploaded files that are never used are never cleaned up (Low, P3)

- **Problem:** an upload link that is used but never saved to a listing, chat or application (the app closed mid-way) leaves the file forever. There is no clean-up cron.
- **Fix:** a daily job that removes storage files older than a day that no table references.
- **Complexity:** medium, because it needs a list of every table and field that holds a file.
- **Category:** architectural, but low risk.

### SEC-09: The website's security policy doesn't restrict scripts (Low, P3)

- **File:** `web/next.config.ts`.
- **Problem:** the Content-Security-Policy only stops framing. There is no `script-src`. On the web, Convex Auth keeps the session in browser storage, so any future XSS bug could take over a staff session. No XSS was found.
- **Fix:** a nonce-based `script-src` through the proxy.
- **Complexity:** medium. Next.js inline scripts and the Paystack popup need allowing, so it should be tested on a preview deploy first.

### SEC-10: Rate-limit rows are never pruned (Low, P3)

- **Problem:** `paymentRateLimits` gets one row per key (per phone number, per user) and never shrinks.
- **Fix:** add it to the daily prune cron.

### SEC-11: The checkout draft is kept unencrypted on the phone (Low, P3)

- **Files:** `src/features/checkout/draft.ts`, `src/store/claim.ts`.
- **Problem:** the name, phone and address in an unfinished checkout sit in AsyncStorage, not the secure store. This is normal for this kind of data, and tokens are already secure, so it is noted only.

### X-01: Paid delivery orders nobody dispatched close as "delivered" after 2 days (decision)

- **File:** `convex/orders/system.ts` (`flagUnconfirmed`).
- **Problem:** this follows your 22 Nov decision. But an order still at `accepted` (never sent out) is also marked delivered and completed 2 days after payment. The farm keeps the money, and the shopper is told to contact support.
- **Suggestion:** auto-close only orders that reached `out_for_delivery`. Older ones become an "overdue" alert for staff instead.
- **Category:** your decision.

### CFG-01: Production settings can't be verified from here (High until confirmed)

- **Problem:** the production deployment is read-only to this session.
- **Required on production:** `JWT_PRIVATE_KEY`, `JWKS`, `SITE_URL`, `WEBSITE_URL`, `AUTH_RESEND_KEY`, `AUTH_EMAIL_FROM`, `EMAIL_REPLY_TO`, `PAYSTACK_SECRET_KEY` (live), `PAYSTACK_PUBLIC_KEY`, `TERMII_API_KEY`, `TERMII_SENDER_ID`.
- **Recommended on production:** `TERMII_CHANNEL`, `TERMII_WEBHOOK_KEY`, `ADMIN_URL`.
- **Must not be set on production:** `PAYMENTS_TEST_STEP` and `AUTH_DEV_LOG_EMAILS`.
- **Also:** dev's text sender is the shared "OE Alert". Check that production uses an approved Farmkeke sender, or one cleared with MTN.

## Phase 2 summary

| ID | Severity | Priority | Category |
| --- | --- | --- | --- |
| SEC-04 | Critical | P0 | Can fix directly |
| STORE-01 | Critical | P0 | Needs your decision |
| SEC-05 | High | P1 | Needs your decision |
| CFG-01 | High | P0 to confirm | Needs you (dashboard) |
| SEC-06 | Medium | P2 | Needs your decision |
| X-01 | Decision | P1 | Needs your decision |
| SEC-07, SEC-08 | Low | P3 | Can fix directly / architectural |
| SEC-09, SEC-10, SEC-11 | Low | P3 | Can fix directly |

Earlier findings: SEC-01 to SEC-03 are in `01-project-map-and-baseline.md`.
