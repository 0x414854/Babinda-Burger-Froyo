# Babinda Burgers & Froyo — website + pickup ordering

A production-oriented Next.js site for **Babinda Burgers & Froyo**, 103 Munro Street,
Babinda QLD 4861. Customers build a takeaway order, choose a pickup slot, submit it
for manual confirmation, and pay at the counter. Staff manage orders from a
password-protected admin area.

> **Best in the Tropics.**

---

## Stack

- **Next.js 16** App Router, TypeScript, Tailwind CSS v4
- **Supabase** (Postgres) for order storage in production; local JSON fallback for
  development
- **Resend + React Email** for order confirmation and status emails
- **Zod** validation and server-side price recalculation
- **jose** signed, HTTP-only admin session cookie
- Local variable fonts (Bricolage Grotesque, Manrope, Instrument Serif) — no remote
  font requests at build or runtime

## Quick start

```bash
npm install
cp .env.example .env.local   # optional for local development
npm run dev
```

Open <http://localhost:3000>.

With no environment variables:

- Orders are written to `.data/orders.json` (git-ignored).
- Emails are written to `.data/outbox.log` and logged to the server console.
- The admin password is `` (development only). The login page shows this
  hint only when `NODE_ENV !== "production"` and `ADMIN_PASSWORD` is unset.

### Admin

- Login: `/admin/login`
- Dashboard: `/admin`
- Order detail: `/admin/orders/[id]`. Staff can also update the status directly in the order list.
- Menu: `/admin/menu`. Add items, edit names, descriptions, categories and prices,
  manage customer choice groups and priced options, upload a dish photo, delete
  an item, and switch between online, in-store only, sold out and hidden. Choice
  groups can be required or optional, single- or multi-select, and can set a
  maximum number of selections. Photos are cropped square, converted to WebP and
  shown on the public menu automatically. Sold-out items remain visible; deleted
  items are removed from the public menu and new orders, while past orders retain
  their saved prices and item names. The **Orders** link shows the pending order
  count while staff are in the menu area, updating every 2 seconds.
- Password: `/admin/password` changes the admin password. The login page also has
  a **Forgot password?** link that emails a one-time reset link valid for one hour.
  The new password is stored as a scrypt hash, not in plain text.
- Stats: `/admin/stats`. Choose a Brisbane calendar day, Monday-to-Sunday week,
  month or year. The product radar compares ordered and collected quantities.
  Sales are the saved order totals grouped by when pickups were completed;
  payments and adjustments at the counter aren't recorded online.

Set a strong `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` before deploying. Sessions
last 12 hours. Login attempts are rate-limited in memory. In production the app
shows a warning in the admin header when these values are missing or short.
Password reset emails use `ORDER_EMAIL_TO` (or the restaurant email) and require
`RESEND_API_KEY`; without Resend, reset links are written to `.data/outbox.log`
for local development only.

### Production environment

See `.env.example`. Required for a real deployment:

| Variable                    | Purpose                                                                                      |
| --------------------------- | -------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`      | Canonical URL used in emails and metadata                                                    |
| `ADMIN_PASSWORD`            | Initial staff login password (10+ characters; change it from `/admin/password` after launch) |
| `ADMIN_SESSION_SECRET`      | Secret used to sign admin cookies (32+ random bytes)                                         |
| `NEXT_PUBLIC_SUPABASE_URL`  | Supabase project URL                                                                         |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key used to read/write orders, menu edits and menu photos                        |
| `RESEND_API_KEY`            | Resend API key                                                                               |
| `ORDER_EMAIL_FROM`          | Verified Resend sender, e.g. `Babinda Burgers <orders@…>`                                    |
| `ORDER_EMAIL_TO`            | Inbox that receives new-order alerts                                                         |

Run `supabase/schema.sql` in the Supabase SQL editor (also run it when upgrading
an existing deployment to add the `deleted` column to `menu_edits` and the
`admin_credentials` table). The tables have RLS enabled with no public policies;
all access uses the service-role key on the server. With no Supabase credentials,
menu edits, deleted-item tombstones and the password hash use `.data/` alongside
`orders.json`.

Uploaded dish photos go to `ORDER_DATA_DIR/menu-images/` in local mode, or to a
private Supabase Storage bucket named `menu-images` when Supabase is configured.
The bucket is created automatically by the service role on the first upload. The
public site reads photos through `/api/menu-images/[name]`, so the bucket itself
does not need public access.

**Local JSON storage does not persist on serverless platforms.** Configure Supabase
for Vercel/Netlify deployments. On a single self-hosted instance, optionally set
`ORDER_DATA_DIR` to a persistent, writable directory for `orders.json`, menu edits,
menu photos and the local email outbox. Leave it unset to retain the existing
`.data/` location.

## Ordering flow

1. Browse `/menu`, customise items (required options, removals, notes).
2. Cart is stored in `localStorage`; `/checkout` collects customer details and a
   15-minute pickup slot in `Australia/Brisbane`.
3. `POST /api/orders`:
   - validates payload with Zod;
   - rebuilds every line from the current menu (seed data plus saved edits), and
     asks the customer to review the cart if its subtotal has changed;
   - checks the submitted slot against server-generated slots (minimum 25 minutes
     lead, last order 30 minutes before close);
   - stores the order as `pending`;
   - emails the customer a receipt and the restaurant a new-order alert.
4. Staff confirm the order at `/admin`, which emails the customer. Status can move
   through `pending → confirmed → preparing → ready → completed`, or be cancelled.
5. The customer status page, admin list and admin order detail refresh every 2 seconds.
   Customer order IDs are unguessable UUIDs and the status page is `noindex`.

No online payments are taken. Totals are standard menu prices and are paid in store.

## Project structure

```
src/
  app/
    (site)/            public site (home, menu, checkout, order status, legal)
    admin/             login + protected admin layout/pages
    api/               orders, pickup slots, admin auth, admin status updates
  components/          cart, menu, checkout, admin, shared UI/icons
  data/business.ts     verified business details, hours, ordering rules
  data/menu.ts         canonical typed menu, options and prices
  emails/              React Email templates
  lib/                 pricing, pickup slots, storage, auth, email, money
supabase/schema.sql
```

Design tokens and reusable classes live in `src/app/globals.css`.

## Data sources and verification

Researched 4–6 December 2026 from public sources. **Re-confirm before launch.**

### Verified business details

- **Name:** Babinda Burgers & Froyo
- **Address:** 103 Munro Street, Babinda QLD 4861
- **Phone:** +61 461 384 589
- **Email:** babindaburgers@gmail.com
- **Tagline:** “Best in the Tropics”
- **Socials:** [Facebook](https://www.facebook.com/people/Babinda-Burgers-Froyo/61587406746001/),
  [Instagram](https://www.instagram.com/babindaburgersandfroyo/)
- **Google rating snapshot:** 4.8 from 113 reviews (December 2026).
  Ratings change, so the site shows the latest snapshot with a date. Update
  `BUSINESS.rating` before launch.
- **Reviews:** genuine public Google review excerpts attributed to Mark Dorloff, H W
  and Robert Platte. Do not add invented testimonials.
- **Froyo flavours:** Original and Coconut are confirmed; Salted Caramel was a
  recent rotating flavour. Exact cup sizes, toppings and prices are not published,
  so froyo is intentionally **in-store only** and not orderable online.
- **Specials:** $5 tacos Tuesday/Wednesday (fish, chicken, pulled pork, pulled
  brisket) and wings (House BBQ Glaze, Chilli Salt). These are shown as
  in-store/ask-us because no public online price was available.

### Opening hours

The owner-supplied hours for this build are **10am–8pm daily** in
`Australia/Brisbane` time. The site header's open/closed indicator uses these hours
and the Queensland local weekday, regardless of the visitor's time zone.

### Menu

Descriptions and prices were transcribed from the restaurant’s printed burger,
breakfast and coffee menu boards (photos supplied December 2026). Transcription
from photographs can introduce errors, and menus change. Confirm every price,
description, option and removal with the owner before taking real orders. Items
marked `priceLabel: "In store"` or `"Ask us"` are deliberately not orderable online.

The current menu has 54 items. Known prices include:

- Breakfast $12–$26.50; kids breakfast $11; breakfast sides $3–$10.
- Babinda Smashed Beef $15, Boulder’s Smashed Beef $20, Daintree Aus Burger $20.50,
  FNQ Smashed Beef $19, Cane Cutter Barn Yard $29.90, Outback Stack $21.
- Cassowary Veggie Burger $16.90, Mirriwinni Fried Chicken $19.90, Babinda Grilled
  Chicken $15, FNQ Grilled Chicken $19.
- Salads $20–$22, kids meals $12, big plates $18–$25, sides $6–$17,
  drinks $4.50–$9, coffee $6.
- Coffee styles: espresso, espresso macchiato, long black, cappuccino, latte,
  flat white, mocha, hot chocolate and chai latte.
- Milkshakes: large 600ml vanilla, chocolate, strawberry or caramel.
- $5 tacos Tuesday/Wednesday and house wings remain in-store/ask-us specials.
- 15% public holiday surcharge; 15% locals discount with ID (froyo excluded)

Cart/checkout displays use the same dataset, but the server recalculates every line
from `src/data/menu.ts` and rejects unavailable or non-orderable items.

### Photography and credits

- 10 food photographs from the restaurant’s public image listings (Restaurant Guru
  gallery) are retained under descriptive filenames in `public/images/menu/` where
  they accurately match the dish: bacon eggs benedict, breaky burger, big breakfast,
  smashed avocado, Boulder’s smashed beef, Daintree Aus, Cane Cutter Barn Yard,
  Mirriwinni fried chicken, chips and original froyo. Replace them with the owner’s
  originals if higher-resolution files are available.
- Breakfast side cards use the placeholder photo until dedicated side photos are
  uploaded from `/admin/menu`.
- The remaining dish photographs are free-license Pexels stock, matched to each dish
  and stored as 1200 × 1200 WebP files under `public/images/menu/`. Pexels photo IDs:
  **19688906, 32334390, 10133376, 9009494, 31450803, 7007929, 28525203, 38896821,
  20115302, 15010290, 28396820, 28618640, 28618642, 39255975, 37520729, 5863643,
  38673828, 32153517, 29392059, 33755324, 37134649, 9650081, 7783361, 4083582,
  35543408, 20395260, 10183543, 5946779, 32460946, 19504115, 7001005, 28162736,
  28735385, 29042349, 15146310, 34452173, 33614210, 40070469, 33706251**.
- Hero burger photograph: Pexels photo **10914838** (free Pexels license).
- Homepage froyo photograph: Pexels photo **1591242**, Kristina Paukshtite (free
  Pexels license).
- Pexels photos are used under the free Pexels license; attribution is not required
  but the source IDs are recorded here for provenance and replacement.
- Brand mark, typography, stickers, map and layout graphics are original CSS/SVG.

No AI-generated food photography is included.

## Before-launch checklist

- [ ] Owner confirms menu items, prices, options, removals and dietary labels.
- [ ] Owner confirms opening hours, public holiday hours and last-order cut-off.
- [ ] Owner confirms whether locals discount applies to online pickup orders.
- [ ] Owner confirms froyo cup sizes/toppings if online froyo ordering is wanted.
- [ ] Update the Google rating/review count and re-check review permission.
- [ ] Set strong `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` (32+ random characters).
- [ ] Create the Supabase project, run `supabase/schema.sql`, add env vars. This
      also creates the `admin_credentials` table and the `menu_edits.deleted` column.
- [ ] Confirm the Supabase Storage bucket `menu-images` can be created by the
      service role, or create it manually once.
- [ ] Sign in, change the admin password from `/admin/password`, and test a menu
      photo upload plus an item deletion.
- [ ] Verify the sending domain in Resend and set `ORDER_EMAIL_FROM`.
- [ ] Update `NEXT_PUBLIC_SITE_URL` and canonical/legal copy.
- [ ] Test a real order end-to-end on a phone.
- [ ] Add analytics/consent tooling if required.
- [ ] Review privacy and terms with the owner (they are practical templates, not
      legal advice).

## Scripts

```bash
npm run dev      # development
npm run lint     # ESLint
npm run build    # production build
npm run start    # run the production build
```

## Notes on security and abuse

- Server-side revalidation of products, options, availability, pickup windows and
  totals.
- Honeypot field and in-memory rate limiting on order creation (8 attempts / 10 min
  per IP per instance). For high-traffic deployments, put rate limiting in a shared
  store (Upstash, Cloudflare, etc.).
- Admin status updates require a valid signed cookie.
- Customer order pages use unguessable UUIDs and are excluded from indexing.
- Supabase RLS is enabled with no public policies; the service-role key is only read
  on the server.

## License / usage

This codebase was built for Babinda Burgers & Froyo. Business data and restaurant
photos remain the property of the business and their respective photographers.
Stock photographs remain subject to the Pexels license.
