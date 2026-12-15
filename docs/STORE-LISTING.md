# Farmkeke store listings

Copy for App Store Connect and Google Play Console, and the answers to their privacy and age forms. Written 12 December 2026, updated 15 December for payments held until delivery from the app, the website and the privacy policy (10 December 2026).

Character counts are checked against each store's limit. Paste each block as it is.

## Shared details

| Field | Value |
|---|---|
| App name (Apple) and title (Google) | Farmkeke: Fresh Farm Food |
| Category | Apple: Shopping (primary), Food & Drink (secondary). Google: Shopping |
| Support URL | https://farmkeke.com/help |
| Marketing / website URL | https://farmkeke.com |
| Privacy policy URL | https://farmkeke.com/legal/privacy |
| Account deletion URL (Google) | https://farmkeke.com/account/delete |
| Contact email | support@farmkeke.com |
| Price | Free. No in-app purchases. Shoppers pay for physical produce through Paystack, which both stores allow outside their own billing |
| Countries | Nigeria only to start. Farmkeke delivers only in its Nigerian service areas |

## Apple App Store

**Subtitle** (30 max)

```
Fresh produce from local farms
```

**Promotional text** (170 max; can be changed without a new review)

```
Buy straight from verified Nigerian farms. The farm accepts your order, then you pay. Delivered to your door or collected from the farm, and refunded if anything's wrong.
```

**Keywords** (100 max, commas, no spaces)

```
farm,produce,vegetables,fruit,groceries,market,yam,tomatoes,eggs,Nigeria,Owerri,Imo,farmers,food
```

**Description**: use the full description below.

## Google Play

**Short description** (80 max)

```
Fresh food straight from verified Nigerian farms, delivered or ready for pickup.
```

**Full description**: use the full description below.

## Full description (both stores, 4,000 max)

```
Farmkeke connects households with verified Nigerian farmers. Buy fresh produce at fair prices, straight from the people who grow it, without market markups along the way.

PAY ONLY AFTER THE FARM ACCEPTS
Place your order and the farm confirms it can fill it. Only then do you pay, securely through Paystack. Farmkeke holds the farm's share until you confirm your order arrived in good condition. If anything is wrong, report it and we refund you.

EVERY FARM IS CHECKED
Our team reviews every farm before it can sell on Farmkeke, so you know who grows your food.

DELIVERED, OR COLLECT IT YOURSELF
Farmkeke riders bring your order to your door. Or choose pickup at checkout: we send you the farm's address and a 4-digit pickup code, and you have 3 days to collect, with no fee.

WHAT YOU CAN BUY
Vegetables, fruits, grains and tubers, poultry and eggs, meat and fish, and more.

SHOPPING MADE SIMPLE
- Check out as a guest with your name and phone number, and save an account later if you like
- See when the farm accepts, packs and sends out your order
- Chat with the farm about your order
- Save your addresses and favourite items
- Read and leave reviews to help other shoppers choose good farms

FOR FARMERS
Sell your harvest to households across your area. Sign up with your phone number, then go to Account, then Sell on Farmkeke. Tell us about your farm, add your NIN, farm photos and bank account, and our team reviews your application. Once approved, you set the price for every pack you sell, manage your orders in the app, and once the shopper confirms the order arrived, your share is paid to your bank. Farmkeke riders collect from your farm.

Farmkeke is run by Farmhaul Technologies Ltd, Nigeria. Questions? support@farmkeke.com
```

## Apple: App Privacy

**Tracking:** No. Farmkeke does not track users across other companies' apps or websites, and has no advertising.

Mark each of these as **collected**, **linked to the user**, **not used for tracking**, with the purpose **App Functionality** unless the table says otherwise.

| Apple data type | What it is in Farmkeke |
|---|---|
| Contact Info: Name | Shoppers, farmers |
| Contact Info: Email Address | Account, bills, password reset |
| Contact Info: Phone Number | Sign-in, order texts, rider contact |
| Contact Info: Physical Address | Delivery addresses, farm address |
| Location: Precise Location | Map pin and "Use my location" (optional) |
| Location: Coarse Location | Finding the delivery area |
| Financial Info: Payment Info | Card type, last 4 digits and expiry from Paystack, saved-card token |
| Financial Info: Other Financial Info | Farmers' bank account details for payouts |
| Purchases: Purchase History | Orders, bills, refunds |
| User Content: Photos or Videos | Farm and produce photos, photos sent in chat or problem reports |
| User Content: Customer Support | Support conversations and problem reports |
| User Content: Other User Content | Chat messages with farms, reviews |
| Identifiers: Device ID | Push notification token (Expo) |
| Other Data: Other Data Types | Farmers' National Identification Number (NIN). Purposes: App Functionality, and Fraud Prevention, Security & Compliance (checked by staff before a farm can sell) |
| Diagnostics: Crash Data | Sentry crash reports. Mark **not linked to the user**: names, phones, emails and payment links are removed before sending |

## Google Play: Data safety

- **Does your app collect or share any of the required user data types?** Yes.
- **Is all of the user data collected by your app encrypted in transit?** Yes.
- **Do you provide a way for users to request that their data is deleted?** Yes: in the app (Account → Delete account) and at https://farmkeke.com/account/delete.

**Shared:** answer **No** for every type. Google does not count sending data to service providers that process it for you (Paystack, Termii, Resend, Expo, Convex, Sentry) as sharing. Nor does it count sending data because the user asked for it (the farm and rider get the shopper's name and address to fill the order they placed).

Mark each as **collected**, **processed ephemerally: No**, and **required** unless the table says **optional**.

| Google data type | Purpose | Required or optional |
|---|---|---|
| Personal info: Name | App functionality, Account management | Required |
| Personal info: Email address | App functionality, Account management | Optional (phone sign-up and guests can skip it) |
| Personal info: Phone number | App functionality, Account management | Required |
| Personal info: Address | App functionality | Required |
| Personal info: Other info (farmers' NIN) | Fraud prevention, security and compliance | Optional (farmers only) |
| Financial info: User payment info | App functionality | Optional (saved cards) |
| Financial info: Purchase history | App functionality | Required |
| Financial info: Other financial info (farmers' bank account) | App functionality | Optional (farmers only) |
| Location: Approximate location | App functionality | Optional |
| Location: Precise location | App functionality | Optional |
| Messages: Other in-app messages | App functionality | Optional |
| Photos and videos: Photos | App functionality | Optional |
| App info and performance: Crash logs | Analytics (finding and fixing crashes) | Required |
| Device or other IDs | App functionality (push notifications) | Optional |

## Age rating

**Apple** (age rating questionnaire): answer **None** to every content question (violence, sexual content, profanity, drugs, gambling, horror and so on). Then:
- Unrestricted web access: No
- User-generated content: Yes (reviews, photos)
- Messaging and chat: Yes (shoppers and farms, about an order)
- Advertising: No
- Age assurance and parental controls: No

Apple's result is likely 13+ because of the messaging. That's fine: the terms already set 18 as the minimum age.

**Google** (IARC questionnaire): category **Shopping / Commerce**. No violence, sexual content, language, drugs or gambling. Then:
- Users can interact or exchange content: Yes
- Shares user location with other users: **Yes**. The rider sees the shopper's map pin, and pickup shoppers see the farm's address
- Digital purchases: No (only physical goods)

**Target audience (Google):** 18 and over. Not designed for children.

## Reviewer access

**Apple** (App Review Information) and **Google** (App content → App access: "All or some functionality is restricted"):

- Shopper: email and password of a shopper account on production
- Farmer: phone number and PIN of a farmer account on production whose farm is approved and has at least one listing
- Note for reviewers:

```
Farmkeke is a marketplace for fresh produce in Nigeria. Shoppers can browse as a guest without signing in. Delivery and pickup are only offered in our Nigerian service areas; when asked for an area, choose Owerri. To see the farmer tools, sign in with the farmer account and open Account, then Switch to farmer mode. Payments are by Paystack for physical goods only; no digital goods or subscriptions are sold.
```

Before submitting, check that the area named in the note has a live listing on production, and put the real test-account details in the forms, never in this file.

## Graphics still to make

| | Apple | Google |
|---|---|---|
| Icon | Comes from the build | `assets/store/play-store-icon-512.png` (done) |
| Phone screenshots | 6.9" iPhone, 1320×2868, 3 to 10 | At least 2, 1080×1920 or larger; 4 to 8 recommended |
| Feature graphic | none | 1024×500, needed |
