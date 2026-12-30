# Danida International Trade — Sourcing & Inquiry Site

Your sourcing partner in China: visitors browse products by industry (Danida Auto, Home &
Furniture, Construction Materials, Machinery & Equipment, Clothing & Fashion, or any industry you
add), like and comment on them, create an account, and send an inquiry or request a quote. Staff
respond from a separate admin panel.

## Running it locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Logging in

- **Admin panel:** go to `/staff/login`
  - Email: `admin@example.com`
  - Password: `admin123`
  - **Change this password (or create your own admin account and delete this one) before you put
    the site anywhere public.**
- **Customers** create their own account at `/register`.

## What's in the admin panel (`/admin`)

- **Industries** — the top-level categories. Add new ones, set a cover image.
- **Products** — title, price, description, a flexible set of spec rows (Year, Mileage, Seats,
  Material, Size — whatever fits the industry), comma-separated filter tags (e.g. "SUV, New" —
  shown as filter chips on the category page), and photos you can label (e.g. "Exterior",
  "Interior") so they group into tabs on the product page. Add more photos any time from the
  Edit page.
- **Inquiries** — every "Request a Quote" (on a product) and every "Send an Inquiry" (general,
  from `/inquiry`, with optional photo/PDF attachments) shows up here. Open one, optionally set a
  price, and reply with a note — it appears in the customer's "My Inquiries" for them to accept
  or decline.
- **Staff Accounts** (admins only) — add teammates with their own login, as Staff or Admin.

## Contact details & WhatsApp

Phone, email and the WhatsApp number shown across the site (top bar, footer, floating button,
inquiry page) live in one place: [src/lib/site-config.ts](src/lib/site-config.ts). Update them
there and they change everywhere.

## Data & uploads

- Data is stored in a local SQLite database file (`dev.db`), created automatically.
- Uploaded photos and inquiry attachments are saved to `public/uploads/`.
- Both are left out of git (see `.gitignore`) since they're local/runtime data, not source code.

## Re-seeding sample data

`npx tsx prisma/seed.ts` creates the admin account and the five starter industries if they don't
already exist (it won't duplicate or overwrite anything you've added).

## Cart

The cart icon in the header is a **quote cart**, not a checkout: customers add products from the
catalog, review quantities on `/cart`, and submit them all as one combined inquiry — there's no
payment step. Products also have an "Offers" flag (the "Featured" checkbox on a product) that
surfaces them on the `/offers` page, and a header search box (`/search`) matches product titles
and descriptions.

## Not yet built

- The language switcher shown in the original design mockups isn't implemented — the site is
  English-only for now.
- No payment/checkout — the cart and inquiries are quote requests; staff reply with pricing and
  the order is finalized outside the site (by phone/WhatsApp/email).

## Deploying

This runs anywhere Node.js runs. For real use you'll want to:
1. Switch the database from SQLite to a hosted database (Postgres is a common choice) — ask me
   when you're ready and I'll walk through it.
2. Put uploaded photos somewhere durable (local disk storage works for a single server, but
   won't survive a redeploy on most hosting platforms).
3. Set a strong, unique password for the admin account.
