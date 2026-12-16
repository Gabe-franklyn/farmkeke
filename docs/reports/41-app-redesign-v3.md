# 41 App redesign v3 (screens 003-117, light and dark)

Branch: `claude/redesign`. Sole design reference: `Farmkeke-Design-v3` (from
`Farmkeke-Claude-Code-v3.zip`). `Integration/verify.cjs` passed before work
started: 234 theme views and 61 illustrated screens.

This was a UI-only redesign. No Convex functions, schema, web app, bundle IDs,
package name, permissions or sign-in flows were changed. `git diff main -- convex web`
is empty. The only app-config change is `userInterfaceStyle: "automatic"`,
which the owner approved so dark mode can follow the phone.

## 1. What was built, by file

### Theme foundation

- `src/theme/tokens.ts`, `src/theme/theme.ts`: light and dark palettes taken
  from the handoff tokens, plus `useTheme()`, `themed()`, `useScheme()`, a
  fixed dark `statusCard` palette for the order-status cards, and
  `currentScheme()`.
- `src/theme/ThemeController.tsx`: works out the scheme from the saved
  preference (System, Light or Dark) and the phone setting. It switches live,
  without remounting the navigator, so navigation state is kept.
- `src/theme/typography.ts`: Inter scale from the layer JSON.
- `src/theme/artwork.generated.ts`: artwork assigned to each screen, taken from
  `Artwork.json`.
- `src/store/prefs.ts`: persisted `theme` preference, `"system"` by default.
- `app/_layout.tsx`: theme controller, status bar and system UI background follow
  the scheme. Uses `expo-system-ui`, which was added to `package.json`.
- `app.json`: `userInterfaceStyle` changed from `"light"` to `"automatic"`.

### Design primitives

- `src/components/design/primitives.tsx`: T, Eyebrow, Title, TopBar, Action,
  Link, Field, Card, NavRow, LinkRow, SectionHead, UnderlineTabs, TabHeader,
  SearchPill, Spinner, Guidance, ChoiceChip, NoteField (with `hideLabel`),
  PageHead and Switch.
- `src/components/design/Page.tsx`: Page and HeaderPage (artwork header, nav
  title, footer).
- `src/components/design/StateScreen.tsx`: full-screen state with artwork or
  icon, eyebrow, title, message and actions.
- `src/components/design/order.tsx`: Stages, OrderTicket, ItemLine and Receipt
  (with `dense`).
- `src/components/design/Artwork.tsx`: Artwork and ArtworkCard.
- `src/components/design/Brand.tsx`: wordmark (light and dark SVG).
- `src/components/icons/design.tsx`: the handoff icon set, including the new
  `DAppearance` icon.
- `src/components/ui/*` and `src/components/premium/*`: existing components
  re-themed onto the tokens so screens not rebuilt from scratch match too.
  `PinPad` gained a `design` tone and `DesignPinPad`. `SelectField` now uses
  the design Field.
- Assets: `assets/redesign/brand`, `curves`, `icons`, `illustrations`,
  `photos` (Harvest, Seller, Homestead).

### Screens

- 003-005 onboarding: `app/(onboarding)/location.tsx`, `choose-area.tsx`,
  `outside-area.tsx`, `src/features/onboarding/useDetectArea.ts`. The location
  permission is only asked after the user taps. 004 reads live areas and
  labels the button "Confirm {area}". 005 shows the confirmation only after a
  successful submit.
- 006-013 auth: `app/(auth)/*`, `src/features/auth/*`.
- 014-018, 097, 099, 101, 102 shopper tabs: `app/(shop)/*`,
  `src/features/home/*`, `src/features/shell/TabBar.tsx`,
  `src/features/shop/*` (ProductGrid, ProductRow, ResultsBar, SaveHeart,
  PhotoViewer).
- 019-024 browsing: `app/category/[slug].tsx`, `app/product/[id].tsx`,
  `app/farm/[id].tsx`, `app/farms.tsx`, `app/search.tsx`, `app/saved.tsx`,
  `src/features/product/ProductDetailView.tsx`.
- 025-030, 103-105 checkout and paying: `app/checkout/*`,
  `app/order-placed/[checkoutId].tsx`, `app/pay/[token].tsx`,
  `src/features/checkout/*`.
- 031-039, 106-114 shopper orders: `app/order/[id]/*`, `app/find-order.tsx`,
  `src/features/orders/*` (OrderView, ProblemForm, PickupQr, steps). The QR on
  033 always uses dark modules on a light tile, in both themes, so it scans.
- 032, 073 chat: `src/features/chat/ChatHeader.tsx` and `ChatThread.tsx`.
  `palette.ts` and `Paperclip.tsx` were removed.
- 040, 076 messages: `src/features/chat/MessagesScreen.tsx`.
- 041-048, 115 alerts and settings: `app/notifications.tsx`,
  `app/settings/*`, `src/features/push/AlertSettingsView.tsx`.
- Appearance setting: `src/features/settings/Appearance.tsx` (System, Light or
  Dark sheet). It is on the Account tab (signed in and signed out) and on the
  Farm tab.
- 049-055, 096 help and info: `app/help.tsx`, `app/support/*`,
  `app/how-it-works.tsx`, `app/about.tsx`, `app/legal/*`, `app/+not-found.tsx`.
- 056-066 become a farmer: `app/sell/*`, `src/features/sell/SellShell.tsx`
  (StepRail), `CodeBoxes.tsx`, `usePhoneAuth.ts` (masking glyph only).
- 067-071 farmer tabs: `app/(farm)/*`, `src/features/farm/ui.tsx` (rewritten),
  `DashboardView`, `OrdersView`, `EarningsView`, `money.tsx`,
  `src/features/farmer/SetupCard.tsx`.
- 072-075, 116, 117 farmer orders: `app/farm-order/[id]/*`,
  `app/farm-dispute/[id].tsx`, `src/features/farm/FarmOrderView.tsx`,
  `SlipView.tsx`, `DisputeView.tsx`, `OrderSheets.tsx`.
- 077-084 listings: `app/listing/*`, `src/features/listings/ListingStep.tsx`.
- 085-095 farmer settings and money: `app/farm-settings/*`,
  `app/farm/payout-account.tsx`, `app/farm/transactions.tsx`,
  `app/farm/reviews.tsx`, `src/features/farm/ReviewsView.tsx`,
  `src/features/farmer/HoursEditor.tsx`.
- 098 add-to-cart sheet: `src/features/shop/AddToCartSheet.tsx`.

## 2. Deviations from the spec and why

- **Kept functions the design leaves out.** The reference doesn't show some
  existing functions, so I kept them:
  - "Decline this order" on 072.
  - The "Not paid yet" earnings note on 072.
  - The terms checkbox on the farmer application review (064).
  - Auto-save on notification settings (044). The design's Save button was not
    added.
- **Design elements not built.** These have no backend support, so they were
  left out:
  - "Remember me" on sign-in.
  - The farm-page heart.
  - Counter badges that have no data behind them.
  - "Reorder photos" on 062. Reordering is still on the listing photo screen
    (080).
- **Added outside the design.**
  - The Appearance row (System, Light or Dark). The owner asked for a theme
    choice, and no reference screen shows one.
  - A "Prefer to call?" option on 050 contact support.
- **Notification tabs (041).** The All, Orders and Payments tabs are filtered
  on the phone by notification kind. No backend field was added.
- **Composer bottom gap.** On 032 and 034 the reference puts 49pt under the
  chat composer (safe area plus 15). On 051 and 073 it puts 62pt. I used
  49pt everywhere.
- **Design photography.** The handoff's Harvest, Seller and Homestead photos
  ship in the app. The owner should confirm the licence.

## 3. Bugs found and fixed

These only showed up at runtime or in the bundle, not at typecheck:

- A NavRow with no `onPress` still rendered a disabled Pressable. This made a
  nested Switch read as "not enabled". NavRow now renders a plain View when it
  has no action.
- In a short chat thread (051 support, 032 chat), the header sat halfway down
  the screen. The inverted list's footer now fills the free space and is
  aligned to the top.
- The chat composer sat on the home indicator. It now keeps the safe area plus
  15pt.
- After "**In short:**" was stripped from legal summaries (055, 092), the text
  started with a lowercase letter. The first letter is now capitalised.
- Receipt rows were taller than the reference on 035, 042, 053 and 064. Added a
  `dense` variant.
- Farmer tab headers sat 3pt low. Fixed with per-screen offsets; a change to
  the shared TabHeader was tried and reverted.
- Row icons were forced to text colour. They now use the accent colour, which
  is lime in dark mode, as in the reference.

TypeScript errors fixed during the work: OrderTicket and ArtworkCard
`onPress`, the Stage note type, the DOCUMENTS note, and missing Image imports.

## 4. Verification

Commands run, all at the final commit:

- `npx tsc --noEmit -p convex`: passed.
- `npx tsc --noEmit -p .`: passed.
- `cd web && npx tsc --noEmit -p .`: passed.
- `cd convex-tests && npm test`: 21 files and 141 tests passed. Running
  `npx vitest run` directly fails on missing modules, both before and after
  this work, so `npm test` is the command to use.
- `cd web && npm run build`: fails with "Environment variable
  NEXT_PUBLIC_CONVEX_URL is not set" while prerendering `/shop`. It failed the
  same way before this work, and `web/` is unchanged.
- `node Integration/verify.cjs` (design package): 234 references and 61
  illustrated screens passed.

### How the running app was checked

- The app ran on Expo web at 430x932pt with the reference safe-area insets
  (59pt top, 34pt bottom). It used a local, scratch-only Convex backend, never
  the live one.
- Each screen was captured in light and dark at the reference height. It was
  placed side by side with the reference, plus a difference overlay.
- Meandiff (0-255, lower is closer) is below. Scores above about 20 are
  usually explained by different data (names, prices, counts, photos), not
  layout. Every high score was looked at by eye.
- Captures are in `/tmp/claude-0/s/810006333713/scratchpad/caps/`, as
  `ID-theme-side.png` (reference, app, overlay) and `ID-theme-app.png`. This is
  a scratch folder and will not last.

### End-to-end flows run in the app

- Shopper sign-in by email and password, the same path as
  `support+review@farmkeke.com`.
- Farmer sign-in by phone and PIN, the same path as `07000000001`.
- Full new-farmer sign-up: phone, code, PIN, profile, photos, bank, review,
  submit. It ended on "Under review".
- Report a problem (DSP-1001).
- Add a saved address.
- Send a support message.
- Live theme switch: Account, then Appearance, then Dark. The screen re-themed
  in place and stayed on `/account`, and the choice was still set after a
  reload.
- Narrow phone: the home screen at 375x812 in dark mode had no overflow.

### Coverage

L and D are light and dark meandiff. A dash means no capture.

| ID | Screen | L | D | Notes |
|---|---|---|---|---|
| 001-002 | welcome, get started | - | - | Unchanged by instruction |
| 003 | location | 2.5 | 3.2 | |
| 004 | choose area | 6.1 | 6.7 | |
| 005 | outside delivery area | 2.6 | 3.3 | |
| 006 | sign in | 6.2 | 6.5 | |
| 007 | create account | 6.5 | 6.8 | |
| 008 | account created | 1.4 | 2.2 | |
| 009 | forgot password | 6.3 | 6.3 | |
| 010 | check email | 1.9 | 2.6 | |
| 011 | reset password | 4.9 | 5.8 | |
| 012 | reset link expired | 3.5 | 3.9 | |
| 013 | password changed | 1.4 | 2.2 | |
| 014 | home | 40.4 | 31.0 | Data: products and photos |
| 015 | categories | 50.0 | - | Data: different categories |
| 016 | cart | 9.4 | 17.6 | |
| 017 | orders | 45.2 | 15.1 | Data: order list |
| 018 | account | 11.2 | 11.2 | Plus the Appearance row |
| 019 | category | 19.5 | - | Data |
| 020 | product | 36.9 | - | Data: product photo and text |
| 021 | farm page | 52.4 | - | Data: farm photos and listings |
| 022 | all farms | 37.5 | - | Data |
| 023 | search | 20.3 | - | Data |
| 024 | saved | 32.4 | - | Data |
| 025 | contact details | 14.4 | 13.2 | |
| 026 | delivery method | 27.0 | - | Data: fees and areas |
| 027 | delivery details | 14.0 | - | |
| 028 | order review | 19.8 | 18.8 | |
| 029 | pay | 8.2 | 9.0 | |
| 030 | order placed | 5.9 | 6.8 | |
| 031 | order details | - | - | Shares OrderView with 106-113 (captured) |
| 032 | chat with farm | 13.1 | 16.0 | |
| 033 | pickup code | 14.1 | 15.6 | QR stays dark on light in both themes |
| 034 | report a problem | 24.3 | - | Data: items |
| 035 | problem sent | 10.6 | 10.9 | |
| 036 | problem report case | 20.7 | 17.5 | |
| 037 | refund | 1.6 | 2.3 | |
| 038 | rate your order | 27.9 | 21.6 | Data: farm photo |
| 039 | find my order (guest) | 9.3 | 9.6 | |
| 040 | messages | 2.8 | 3.8 | |
| 041 | notifications | 15.1 | 16.6 | |
| 042 | edit profile | 6.8 | 7.8 | |
| 043 | login details | 4.5 | 5.5 | |
| 044 | notification settings | 13.5 | 17.2 | No Save button (auto-save) |
| 045 | addresses | 2.5 | 3.3 | |
| 046 | address edit | 9.8 | 11.0 | |
| 047 | delete account | 7.8 | 7.8 | |
| 048 | account deleted | 1.4 | 2.1 | |
| 049 | help and FAQ | 13.5 | 14.8 | |
| 050 | contact support | 11.6 | 12.6 | Plus "Prefer to call?" |
| 051 | support conversation | 7.1 | 10.7 | |
| 052 | how it works | 14.2 | 14.8 | |
| 053 | about | 9.9 | 10.9 | |
| 054 | terms and policies | 7.5 | 8.9 | |
| 055 | legal document | 22.2 | 25.2 | Data: real legal text |
| 056 | sell intro | 12.8 | 13.1 | |
| 057 | farmer sign in | 3.7 | 4.2 | |
| 058 | phone | 6.8 | 7.0 | |
| 059 | code | 2.7 | 3.7 | |
| 060 | create PIN | 3.5 | 4.0 | |
| 061 | application profile | 9.3 | 9.9 | |
| 062 | application farm photos | 24.5 | 23.4 | Data: photos |
| 063 | application bank | 22.8 | 18.3 | Captured filled in |
| 064 | application review | 36.7 | 30.3 | Data, plus the terms checkbox |
| 065 | application sent | 10.6 | 10.8 | |
| 066 | application status | 3.9 | 4.3 | |
| 067 | dashboard | 37.3 | 26.6 | Data: counts and setup card |
| 068 | farmer orders | 7.3 | 8.7 | |
| 069 | listings | 43.3 | 33.8 | Data: listings and photos |
| 070 | earnings | 39.5 | 32.5 | Data state differs |
| 071 | farm | 15.1 | 14.0 | Plus the Appearance row |
| 072 | farmer order details | 20.1 | 17.1 | Pickup order vs delivery in reference; decline link kept |
| 073 | chat with buyer | 8.1 | 9.2 | |
| 074 | packing slip | 10.1 | 10.3 | |
| 075 | dispute case | 12.5 | 11.5 | |
| 076 | farmer messages | 6.3 | 9.3 | |
| 077 | new listing | 7.6 | 7.9 | |
| 078 | listing overview | 14.4 | 15.4 | |
| 079 | about the produce | 14.4 | 15.1 | |
| 080 | photos | 63.4 | 56.9 | Captured in edit state; reference is add state |
| 081 | price, unit, stock | 8.9 | 9.4 | |
| 082 | delivery and pickup | 9.4 | 9.5 | |
| 083 | preview | 27.5 | 28.0 | Data |
| 084 | sent for review | - | - | Built (StateScreen); fixture farm is trusted, so listings go live directly |
| 085 | business profile | 22.8 | 18.4 | Data |
| 086 | finish setting up | 9.5 | 10.7 | |
| 087 | availability | 12.5 | 11.8 | |
| 088 | fulfilment | 19.2 | 17.8 | |
| 089 | documents | 37.5 | 24.5 | Fixture has no documents |
| 090 | help | 10.4 | 11.6 | |
| 091 | support | 6.9 | 8.0 | |
| 092 | farmer terms | 23.4 | 25.6 | Data: real legal text |
| 093 | payout account | 6.2 | 7.2 | |
| 094 | activity, transactions | 33.1 | 23.6 | Fixture has a fee row, so the list shows instead of the empty state |
| 095 | reviews | 8.3 | 9.6 | |
| 096 | page not found | 3.5 | 4.0 | |
| 097 | account signed out | 16.6 | - | |
| 098 | add-to-cart sheet | 59.6 | 39.9 | Taken over the home screen; the sheet itself matches |
| 099 | cart empty | 6.2 | - | |
| 100 | orders empty | - | - | Shares the empty state with 101; needs an account with no orders |
| 101 | orders signed out | 11.4 | - | |
| 102 | saved signed out | - | 5.0 | |
| 103 | delivery method, pickup selected | - | 14.9 | |
| 104 | pay by link, invalid link | 3.4 | 4.0 | |
| 105 | payment failed | - | - | Built; needs a failed Paystack return |
| 106 | bill ready | 14.6 | 13.8 | |
| 107 | bill to pay, pickup | 13.0 | - | |
| 108 | collected | - | - | Shares OrderView; needs a state change on the backend |
| 109 | completed | - | - | Shares OrderView; needs a state change on the backend |
| 110 | paid, ready to collect | 12.5 | - | |
| 111 | pickup ready | 13.5 | 12.9 | |
| 112 | problem reported | 12.7 | 12.6 | |
| 113 | waiting for farm | 14.6 | - | |
| 114 | report a problem, empty | 11.7 | 12.9 | |
| 115 | addresses, empty | 1.3 | 2.1 | |
| 116 | buyer collecting | 21.7 | 18.3 | |
| 117 | rider collecting | - | - | Shares FarmOrderView with 116; needs a delivery order accepted with a rider |

## 5. Open questions and guessed decisions

- Can the Harvest, Seller and Homestead photos ship in the store build?
- Where the reference composer gap varies (49pt or 62pt), I used 49pt.
- Notification tabs are filtered by kind on the phone. A backend category
  would be more exact.
- Opening a signed-in route cold on web (a reload or deep link) sends the user
  to `/account` before auth has loaded. This was already the behaviour before
  this work and was not changed. All captures were taken by navigating inside
  the app.
- One web-only quirk: the Finish-setting-up card on the dashboard needed a
  forced click in Playwright. Real taps work.
- The design's "Remember me", farm heart and counter badges were left out
  because the backend has no support for them. Tell me if any should be built.

## 6. What's next

- Check on a physical iPhone and Android phone in both themes. Look at the
  status bar and navigation bar colours, the keyboard over the chat composer
  and forms, and larger system text sizes.
- Capture 031, 100, 105, 108, 109 and 117 against a backend seeded with those
  states.
- Owner review of the deviations above, then merge `claude/redesign` when ready.
