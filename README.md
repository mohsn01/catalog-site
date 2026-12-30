# Danida International Trade — Sourcing & Inquiry Site

Your sourcing partner in China: visitors browse products by industry (Danida Auto, Home &
Furniture, Construction Materials, Machinery & Equipment, Clothing & Fashion, or any industry you
add), like and comment on them, create an account, and send an inquiry or request a quote. Staff
respond from a separate admin panel.

## Running it locally

Copy `.env.example` to `.env`, fill in the Supabase values, then:

```bash
npm install
npx prisma generate
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Your local site then uses the same online data as
the live site, so edits you make locally are real.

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

- Data is stored in a Supabase Postgres database.
- Product and industry photos are in the public `catalog` storage bucket.
- Files customers attach to inquiries are in the private `inquiries` bucket. Only signed-in staff can
  open them.
- Photos are shrunk in the browser before upload. One form can send up to 4MB of files in total.

### Moving the original local data to Supabase

`npm run db:deploy` creates the tables, then `npm run copy-to-supabase` copies `dev.db` and
`public/uploads`. The copy only reads your local files, and stops if the online database already has
data. Customers and staff need to sign in again afterwards.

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

Connect the GitHub repository in Netlify and add `DATABASE_URL`, `SUPABASE_URL` and
`SUPABASE_SECRET_KEY` as environment variables before the first deploy. Netlify detects Next.js by
itself.

Do not run the seed script against the live database: it creates an admin account with the published
`admin123` password.
