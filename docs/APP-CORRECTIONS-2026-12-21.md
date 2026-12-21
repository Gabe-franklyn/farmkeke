# Farmkeke bugs and fixes — 21 December 2026

The nine corrections below are implemented in the mobile app. Fix 9 also
applies to the website. Verify each affected platform before release.

## 1. Headings clip the bottoms of letters

Shared text styles now reserve at least 1.25 times the font size for line
height, including headings with screen-specific overrides.

- **Categories tab** — The lower loop of the “g” in “Categories” is cut off
  above the search bar.
- **Forgot PIN screen** — The tail of the “y” in “Reset your PIN” is cut off
  above the mobile number field.

**Scope** — Fix both headings and check other screens in both shopper and
farmer modes for the same clipping. Include shared headings, labels and
other text containing letters that extend below the baseline, such as
g, j, p, q and y. Correct any similar cases found.

**Verification** — Confirm the full “g” on the Categories tab and the full
“y” on the Forgot PIN screen. Check affected screens on Android and iOS at default and larger
text sizes for clipped letters, overlapping text or unintended layout changes.

## 2. “How it works” heading touches the left edge

Illustrated headers now use the same 20-point horizontal inset as the body.

Both lines of the heading sit against the left edge of the screen. Align
them with the left margin of “From the farm, directly to your home.” below
the illustration. Keep the illustration full width.

**Verification** — Check the heading on Android and iOS at narrow and wide
screen sizes. Both lines should remain fully visible and clear of the artwork.

## 3. The keypad covers “Send code” during farmer phone verification

Farmer sign-up now lifts the pinned footer on both platforms and removes
the extra bottom safe-area space while the keyboard is open.

On “Verify your phone” (step 1 of 5 in farmer sign-up, `app/sell/phone.tsx`),
focusing the mobile number field opens the native keypad over the button.

- Keep “Send code” at the bottom of the screen while the keypad is closed.
- When the keypad opens, move the button with it so it sits immediately
  above the keypad, fully visible and tappable without dismissing the keypad.
- Return the button to its original position when the keypad closes.

**Verification** — On Android and iOS, open and dismiss the keypad, then
reopen it. Check that the number field stays accessible and that one tap on
“Send code” submits a valid number while the keypad is open.

## 4. Show the full “Apply as a farmer” label on both screens

The farmer action uses a centred row. The Account card now grows with
its content. Shared buttons allow longer labels to fit beside their icons.

On “Farmkeke for farmers” (`app/sell/index.tsx`), the label wraps before
“farmer” and the arrow sits at the far right of the button. Keep the full
label on one line, place the arrow immediately after it with a small gap,
and centre the pair within the button.

On the Account tab (`app/(shop)/account.tsx`), the green button in the
“Sell on Farmkeke” card shows only “Apply as a”. Keep the full label
“Apply as a farmer” visible on one line and centred within the button.

**Scope** — Check buttons across shopper and farmer screens for missing
words, clipped text and awkward line breaks. Fix similar cases found.

**Verification** — Check both buttons on narrow and wide Android and iPhone
screens. Confirm that the full label fits on one line and that the arrow on
“Farmkeke for farmers” stays aligned beside it. Check affected buttons at
larger text sizes for clipping or overlap.

## 5. Show the number of distinct products on both cart icons

The cart icon in the Home header and the Cart tab in the bottom navigation
show no visible count after a shopper adds a product. Keep both badges in
sync, updating immediately on add or removal. Hide them when the cart is empty.

Count each distinct product listing once, regardless of quantity. Keep
the actual quantities and price calculations unchanged.

**Verification** — Start with an empty cart. Add 1 kg of Garri (1), change
it to 2 kg (still 1), add tomatoes (2), remove Garri (1), then remove the
tomatoes (both badges disappear). Check both icons at each step.

The Home header, Cart tab and product page share a count of unique listing
IDs. Adding another selling unit of the same listing still counts once.

## 6. Prompt for push notifications on first launch and remind users

**Requested behaviour** — Enable push notifications automatically where
permitted. Otherwise prompt on first launch and remind users every 60 seconds
while the app is open until they enable notifications.

One reminder covers guests, shoppers and farmers. Dismissing it starts a
60-second timer. The timer stops in the background and restarts when the
app returns and permission is still off. A reminder waits while typing,
adding a product or viewing notification settings.

**Platform handling** — Use existing permission when granted. Full alerts
require consent on iOS and Android 13+. Use a dismissible in-app reminder
for the one-minute repeat. Request native permission only when the OS allows
it. Offer “Open Settings” if the system will no longer show the prompt.
Keep the app usable without permission.

**Verification** — Test fresh installs, dismissal, denial and enabling in
Settings on both platforms. Avoid overlapping prompts, pause reminders in
the background and stop them as soon as permission is granted.

## 7. Show unread notifications in red and white and clear on opening

Show the unread count in white on a red badge on the notification bell
on shopper Home, the farmer Dashboard and the Farm tab. Hide the badge
at zero. The server caps the count at 99, displayed as 99+.

Opening Notifications should automatically mark all existing notifications
for that mode as read and clear the badge. Keep the notification history
available. No individual taps or manual “Mark all read” action should be
needed. Keep shopper and farmer counts separate.

**Verification** — Receive two notifications and check that the badge shows
2. Open Notifications and return without tapping a message. The badge should
be gone. A new notification should bring it back with 1. Repeat in both modes.

## 8. Show the assigned rider’s number and fix blank dialers

Farmers now see the rider’s phone number below their name on the order.
“Call” opens the rider’s number and “Call buyer” opens the buyer’s number.
The shopper’s rider button and both support screens use the same dialing
logic. Missing or invalid numbers have no call button. If the phone app
cannot open, Farmkeke displays the number for manual dialing.

**Build requirement** — Create a new Android build to include the native
`expo-intent-launcher` module.

**Verification** — On Android and iOS, use an active delivery with different
buyer and rider numbers. Check each number in the phone app without placing
a call. Reassign the rider and confirm the displayed number and “Call”
button both update while the buyer’s number stays the same. Check the
shopper’s rider button and both support screens as well.

## 9. Let shoppers report problems after delivery

The order list offered “Report a problem” for delivered orders, but the
form could say delivery had not happened once a payout had started. On web
and mobile, eligible reports still open formal disputes. When that window
closes, the buyer can send the affected items, quantities, note and up to
four photos to support with the order attached. A support ticket leaves
the payment and payout unchanged.

**Verification** — Use test orders on web, Android and iOS. Check that a
delivered order before payout opens a dispute. On a separate order with
a failed payout, check that “Send to support” creates a ticket for the
correct order. Check that opening the form before payout and submitting
afterwards preserves the draft and asks the buyer to review it again.
View-only visitors cannot submit, and existing disputes link to their case.
