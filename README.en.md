# Koyo

Luxury sushi ordering for mobile in Gothenburg, with delivery within 10 km of Järntorget or pickup at Järntorget 4.

**Svenska:** [README.md](README.md)

## What the site does

Koyo is a bilingual ordering app (Swedish and English) with customer accounts, an admin panel, card payments via Stripe, and Swish. The menu, prices, opening hours, and orders are managed in admin.

### For the customer

- Home page with open/closed status, estimated wait time, and featured dishes.
- Menu sorted by sales over the last 3 months. The first 10 dishes appear first, then more as you scroll.
- Search, categories, and filters that hide dishes with selected allergens (gluten, shellfish, nuts, and others).
- Each dish has its own page with ingredients, allergens, and price.
- Cart with suggestions for the best-selling sides and drinks.
- Sign in with email and password, or Google.
- Profile: name, phone, address, password, saved addresses, personal allergies, reward balance, and referral code.
- Checkout: delivery or pickup, requested time, kitchen note, reward, and an 18+ check when the cart contains alcohol.
- Delivery is allowed only within 10 km of Järntorget. The address is checked automatically.
- Pay with Swish or card via Stripe. The order continues only after payment is confirmed.
- Order history for up to one year, live status, and **Order again**.
- Receipt emailed after a paid order.
- Delivery number and receive code on the order. The customer can confirm receipt or report a problem.
- Rating and comment after delivery.
- Download personal data or delete the account (GDPR).

### Rewards, referrals, and expiry

- After a paid order the customer earns about 10% of the amount actually paid by card or Swish. The reward itself does not earn a further reward.
- Each reward amount lasts 6 months. A reminder is sent one month before expiry.
- Referral: when a new customer pays for their first order, the recruiter receives 10% of that order as a one-time discount on the next purchase.
- A referral is rejected if it looks like the same person, for example the same email (Gmail dots and plus-addresses count), the same phone, the same device, or the same Google account.

### For admin and kitchen

The admin panel is at `/admin`.

- Dashboard with daily, weekly, and yearly revenue from 1 January, as amounts plus bar and pie charts.
- The same charts for dishes sold, from best to worst.
- Create, edit, and delete categories and products, including price, image, ingredients, allergens, and whether the item is alcohol.
- Adjust sides and drinks.
- Opening hours per weekday.
- Orders: status, requested time, and kitchen note.
- Kitchen view with open paid orders, allergens, customer allergies, and notes. The page refreshes automatically.
- Settings: phone, email, address, Swish number, delivery fee, minimum order, radius, reward percent, wait time, pause message, and whether new orders are paused.
- Confirm delivery with the delivery number and receive code.

### Delivery confirmation

When an order is paid, a delivery number (`LEV-XXXXXX`) and a four-digit receive code are created.

1. The courier opens `/leverans` and enters the delivery number and receive code.
2. The confirmation is stored in the database. The customer sees that the food was delivered.
3. Admin can confirm with the same codes.
4. The customer can confirm receipt or report a problem.
5. If there is no internet at the door: call or text Koyo. The same codes can be registered when the connection is back. A second confirmation with the same codes does not change the order.

### Payment safety

If payment is interrupted, the order is marked paid only after Stripe or Swish has confirmed the amount. The customer can resume an unpaid order from the order page.

Without Stripe and Swish keys, payment runs in demo mode so the full flow can be tested locally.

### Email and SMS

With Resend the site sends:

- a temporary password when an account is created with Google
- a receipt after payment
- a notice when the order is ready for pickup or out for delivery
- a reminder before a reward expires

SMS is sent when `SMS_WEBHOOK_URL` is set. Otherwise SMS is written to the server console.

### SEO

Public pages have a title, description, canonical URL, and Open Graph tags. `/sitemap.xml` and `/robots.txt` are included. The home page, menu, and dish pages include structured data.

## Run locally

Requirement: Node.js 20 or later.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

In development without `DATABASE_URL`, data is stored in `data/store.json`. The file is created automatically the first time the site reads the store.

### Sign-in

Local demo accounts are created when the store is seeded. Passwords must not be published. Change them before the site is used in production.

- Admin login: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)
- Delivery: [http://localhost:3000/leverans](http://localhost:3000/leverans)

## What must be in place

Copy `.env.example` to `.env.local` and fill in the values. Restart `npm run dev` after changes.

### 1. The website

| Variable | Why |
| --- | --- |
| `AUTH_SECRET` | Signs the login cookie. Use a long random string in production. |
| `NEXT_PUBLIC_SITE_URL` | Public address, for example `https://koyo.se`. Used for SEO, the sitemap, and links. |

Locally, `AUTH_SECRET` is enough. Without `NEXT_PUBLIC_SITE_URL`, the site uses `http://localhost:3000`.

### 2. The database

On Vercel, data must live in PostgreSQL. Vercel Postgres is Neon.

1. Create a Postgres/Neon store in Vercel Storage, or a database at Neon.
2. Connect the store to the project so `DATABASE_URL` or `POSTGRES_URL` is set.
3. Redeploy. On the first request the `koyo_store` table is created and demo data is inserted if the store is empty.

Locally you can also set `DATABASE_URL` in `.env.local` to test against Postgres. Without that variable the file `data/store.json` is used. In production the site will not start without a database URL.

Do not commit `data/store.json`. It is already in `.gitignore`.

### 3. Google sign-in

1. Create an OAuth client ID in Google Cloud Console, type web application.
2. Add the redirect URI:
   - local: `http://localhost:3000/api/auth/google/callback`
   - production: `https://your-domain/api/auth/google/callback`
3. Set `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`.
4. Also set Resend, otherwise the account is created but the password appears only in the server log.

The first Google sign-in creates the customer account from the Gmail address. The customer receives a password and can then sign in with email after changing the password under Profile.

### 4. Email

1. Create an account at [Resend](https://resend.com).
2. Verify the sender domain.
3. Set `RESEND_API_KEY` and `EMAIL_FROM`, for example `Koyo <hej@your-domain.se>`.

Without Resend, ordering still works, but receipts, welcome passwords, and reminders are not sent.

### 5. Card payments with Stripe

1. Create an account at [Stripe](https://stripe.com) and copy the secret key.
2. Set `STRIPE_SECRET_KEY` (`sk_test_...` for test, `sk_live_...` for live).
3. Create a webhook to `https://your-domain/api/stripe/webhook` for the event `checkout.session.completed`.
4. Set `STRIPE_WEBHOOK_SECRET` (`whsec_...`).

Locally you can use the Stripe CLI:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Without `STRIPE_SECRET_KEY`, a demo card-payment page is shown.

### 6. Swish

Live Swish requires Swish Commerce and certificates from the bank.

1. Set `SWISH_PAYEE_ALIAS` to the Swish number, digits only, for example `1234567890`.
2. Place the certificate and key on the server and set:
   - `SWISH_CERT_PATH`
   - `SWISH_KEY_PATH`
   - `SWISH_CA_PATH` if the bank requires a CA file
3. Set `SWISH_BASE_URL`:
   - test: `https://mss.cpc.getswish.net/swish-cpcapi/api/v2`
   - production: `https://cpc.getswish.net/swish-cpcapi/api/v2`
4. Swish calls `https://your-domain/api/swish/callback`. The domain must be publicly reachable over HTTPS.

The certificate files must be readable from the paths in the environment variables. On Vercel this is easiest on a host where the files can be uploaded, or on your own server. Without certificates, Swish runs in demo mode with the **Simulate Swish payment** button.

The Swish number shown to the customer can also be changed under Admin → Settings. That is display text. The payment itself uses `SWISH_PAYEE_ALIAS`.

### 7. SMS

Set `SMS_WEBHOOK_URL` to an HTTPS endpoint that accepts JSON:

```json
{ "to": "0701234567", "text": "Koyo: din order ..." }
```

Without that variable, SMS is logged and the customer receives email instead when Resend is configured.

## Publish on Vercel

1. Push the code to GitHub.
2. Import the project in Vercel.
3. Connect Postgres/Neon and check that `DATABASE_URL` exists.
4. Add all environment variables above.
5. Set `NEXT_PUBLIC_SITE_URL` to the production domain.
6. Add the Google redirect, Stripe webhook, and Swish callback for the same domain.
7. Deploy and open the site. Sign in as admin and:
   - change the demo passwords
   - check opening hours, prices, and the Swish number
   - place a test order

Production needs the Node environment that Vercel provides for Next.js. Image uploads in admin are saved in `public/uploads`. On Vercel the filesystem is not persistent. Use image URLs or external image storage in production.

Before launch: change passwords, run Stripe and Swish with live keys, review the privacy pages and walk through the menu and checkout on a phone.

## Important addresses

| Page | Address |
| --- | --- |
| Home | `/` |
| Menu | `/menu` |
| Dish | `/menu/[id]` |
| Cart | `/cart` |
| Checkout | `/checkout` |
| Customer login | `/login` |
| Register | `/register` |
| Profile | `/account` |
| Orders | `/orders` |
| Admin | `/admin` |
| Kitchen | `/admin/kitchen` |
| Delivery | `/leverans` |
| Sitemap | `/sitemap.xml` |
| Robots | `/robots.txt` |

## Stack

- Next.js 16, React 19, Tailwind CSS 4
- PostgreSQL/Neon via `postgres`, with a local JSON file in development
- Stripe Checkout and Swish Commerce
- Resend for email
- OpenStreetMap Nominatim for the 10 km address check
