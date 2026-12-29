# Zinnorraa — Jewellery E-Commerce Storefront

Minimal, mobile-first jewellery storefront for **Zinnorraa** (`@zinnorraa._`) built with Next.js App Router, TypeScript, Tailwind CSS, Zod, Sharp, and Supabase.

- **Database & Storage:** Supabase (`products`, `orders`, `order_items` tables + `product-images` Storage bucket).
- **Orders:** Saved to Supabase first via a `SECURITY DEFINER` RPC (`create_order`) that verifies stock and authoritative prices on the server, then opens `https://wa.me/<NEXT_PUBLIC_WHATSAPP_NUMBER>?text=...` with the generated order reference (`ZN-YYYYMMDD-XXXX`).
- **Owner Portal:** Protected `/admin` dashboard (`/admin/products`, `/admin/orders`) authenticated with Supabase Auth (`OWNER_EMAIL` only).

---

## 1. Supabase Setup

1. Open your Supabase project (`https://tmontiwkxefniloesrqp.supabase.co`).
2. Open **SQL Editor** and open [`supabase/schema.sql`](supabase/schema.sql):
   - Replace `REPLACE_WITH_YOUR_OWNER_EMAIL@example.com` inside `public.is_owner()` with your exact owner email address.
   - Run the full SQL script. This creates `products`, `orders`, `order_items`, RLS policies, the `product-images` public Storage bucket, and the `create_order` RPC function.
3. In **Authentication -> Users**, click **Add User** (or **Invite User**) and create your single owner account using that exact email and a strong password.
4. In **Authentication -> Providers -> Email** (or **Sign In / Providers**), turn **OFF** *"Allow new users to sign up"* so public sign-ups are disabled.

---

## 2. Environment Variables (Local & Vercel)

### Local Setup (`.env.local`)
1. Copy the template if needed:
   ```powershell
   Copy-Item .env.local.example .env.local
   ```
2. Fill in all variables in `.env.local` (never commit `.env.local`):
   - `NEXT_PUBLIC_WHATSAPP_NUMBER=919987994833` *(country code + digits only)*
   - `NEXT_PUBLIC_SITE_URL=http://localhost:3000`
   - `NEXT_PUBLIC_INSTAGRAM_URL=https://instagram.com/zinnorraa._`
   - `NEXT_PUBLIC_SUPABASE_URL=https://tmontiwkxefniloesrqp.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY=<your anon or publishable key>`
   - `SUPABASE_SERVICE_ROLE_KEY=<your service_role or secret key — server/local scripts only>`
   - `OWNER_EMAIL=<your exact owner email>`

### Vercel Environment Variables
In **Vercel Dashboard -> Project Settings -> Environment Variables**, add:
- `NEXT_PUBLIC_WHATSAPP_NUMBER` (`919987994833`)
- `NEXT_PUBLIC_SITE_URL` (`https://your-domain.com`)
- `NEXT_PUBLIC_INSTAGRAM_URL` (`https://instagram.com/zinnorraa._`)
- `NEXT_PUBLIC_SUPABASE_URL` (`https://tmontiwkxefniloesrqp.supabase.co`)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `OWNER_EMAIL`
- `SUPABASE_SERVICE_ROLE_KEY` *(optional server-side; only add if needed by future server tasks—never prefix with `NEXT_PUBLIC_`)*

> **Important:** `NEXT_PUBLIC_*` environment variables (including `NEXT_PUBLIC_WHATSAPP_NUMBER`) are baked into the client bundle at **build time**. Whenever you add or change them in Vercel, trigger a **Redeploy** so the live site picks them up.

---

## 3. Running Locally

```powershell
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 4. Importing Instagram Products (Batch Seed)

1. Follow [`import/INSTRUCTIONS.md`](import/INSTRUCTIONS.md) to populate `import/products.csv` and save images in `import/images/`.
2. Run the idempotent importer:
   ```powershell
   npx tsx scripts/seed-from-import.ts
   ```
   Images are resized to a maximum width of `1600px`, converted to `.webp` via `sharp`, and uploaded to Supabase Storage (`product-images`). Re-running updates existing rows by `slug` without creating duplicates.
3. Once finished, add `import/` to `.gitignore` if you want to keep raw CSV/notes local.

---

## 5. Managing Products & Orders Online (`/admin`)

Open `/admin` (or `/admin/login`) on your live site or locally, and sign in with your `OWNER_EMAIL` and password.

- **Add / Edit Products (`/admin/products`):**
  - Upload multiple photos (automatically compressed to max `1600px` WebP and stored in `product-images`).
  - Toggle **Published / Hidden** or **In Stock / Sold Out**, edit prices/details, or delete products.
  - Changes invalidate Next.js route caches immediately so updates appear on `/`, `/shop`, and `/product/[slug]` **without redeploying**.
- **Manage Orders (`/admin/orders`):**
  - View incoming orders saved before WhatsApp handoff, update order status (`pending`, `confirmed`, `paid`, `shipped`, `delivered`, `cancelled`), and tap **Message customer on WhatsApp** directly from your phone.

---

## 6. Deploying & Redeploying on Vercel

1. Push your commits to GitHub (`vedx04/Zinnorraa`):
   ```powershell
   git push origin main
   ```
2. Vercel builds and deploys automatically on every push to `main`.
3. Whenever you change any `NEXT_PUBLIC_*` environment variable in Vercel, go to **Deployments -> ... -> Redeploy**.
