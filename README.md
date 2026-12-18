# Zinnorraa — Jewellery E-Commerce Storefront

Minimal, mobile-first jewellery storefront for **Zinnorraa** (`@zinnorraa._`) built with Next.js App Router, TypeScript, Tailwind CSS, Zod, and Sharp.

There is **no database and no external backend** in this version:
- Product catalogue lives in `data/products.json`.
- Product images are stored locally under `public/products/<slug>/`.
- Customer orders are composed client-side and sent directly to your WhatsApp via `https://wa.me/...`.
- The `/admin` owner portal works **only in local development** (`NODE_ENV === "development"`) and returns `404` in production.

---

## 1. Running Locally

1. Install dependencies (if not already installed):
   ```powershell
   npm install
   ```

2. Create your local environment file from the template:
   ```powershell
   Copy-Item .env.local.example .env.local
   ```
   Edit `.env.local` and set your real WhatsApp number (country code + digits only, e.g. `919876543210` for India), site URL, and Instagram URL.

3. Start the development server:
   ```powershell
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## 2. Adding & Managing Products (Local Owner Portal)

While `npm run dev` is running locally, open:
- [http://localhost:3000/admin/products](http://localhost:3000/admin/products)

From the Owner Portal you can:
- **Add new products** (`/admin/products/new`): enter name, description, price (INR), category, stock status, and upload multiple images.
  - Images are automatically resized to a maximum width of `1600px`, converted to `.webp` using `sharp`, and saved under `public/products/<slug>/`.
  - A unique URL slug is generated automatically.
- **Edit products**, **Hide / Unhide** from `/shop`, **Mark Sold Out / In Stock**, or **Delete** products (with confirmation, removing both the JSON entry and the product's image folder).

> **Important:** After adding or editing products locally, commit and push your changes (`data/products.json` and `public/products/...`) to publish updates to the live site.

> **Security:** Every `/admin` page, `/api/admin/*` route, and `src/proxy.ts` enforces `process.env.NODE_ENV === "development"`. In production (`next build` / `next start` / Vercel), all `/admin` and `/api/admin` routes return **404** and the admin link is hidden.

---

## 3. Publishing to GitHub & Vercel

1. **Create a GitHub repository** (private or public) and push your code:
   ```powershell
   git add .
   git commit -m "Initial Zinnorraa storefront"
   git branch -M main
   git remote add origin https://github.com/<your-username>/zinnorraa.git
   git push -u origin main
   ```
   *(Never commit `.env.local`; it is already ignored by `.gitignore`.)*

2. **Deploy on Vercel:**
   - Go to [vercel.com](https://vercel.com), click **Add New Project**, and import your GitHub repository.
   - In **Environment Variables**, add:
     - `NEXT_PUBLIC_WHATSAPP_NUMBER` (e.g. `919876543210`)
     - `NEXT_PUBLIC_SITE_URL` (e.g. `https://zinnorraa.com`)
     - `NEXT_PUBLIC_INSTAGRAM_URL` (e.g. `https://instagram.com/zinnorraa._`)
   - Click **Deploy**.
   - Every time you add/edit products locally via `/admin` and run `git commit` + `git push`, Vercel automatically rebuilds and publishes the updated storefront.

---

## 4. Connecting a Custom Domain on Vercel

1. Open your project in the **Vercel Dashboard** -> **Settings** -> **Domains**.
2. Enter your domain (e.g. `zinnorraa.com` and `www.zinnorraa.com`) and click **Add**.
3. Update your DNS records at your domain registrar (GoDaddy, Namecheap, Cloudflare, etc.) as instructed by Vercel (typically an `A` record pointing `@` to `76.76.21.21` and a `CNAME` record pointing `www` to `cname.vercel-dns.com`).
4. Once SSL is provisioned, update `NEXT_PUBLIC_SITE_URL` in Vercel **Environment Variables** to `https://zinnorraa.com` and redeploy so Open Graph tags, `robots.txt`, and `sitemap.xml` use your live domain.

---

## 5. Upgrading to Supabase Later

All product reads and writes are isolated inside a single data-access module:
- **`src/lib/products.ts`**

No page, layout, or UI component reads or writes `data/products.json` directly. When you are ready to move to a live database and cloud image storage:

1. **Replace `src/lib/products.ts`:**
   Swap the file-system calls (`readProductsFromDisk` / `writeProductsToDisk`) inside `getProducts`, `getAdminProducts`, `getAdminProductsForApi`, `getProductBySlug`, `getProductById`, `getCategories`, `generateUniqueSlug`, `createProduct`, `updateProduct`, and `deleteProduct` with queries to your Supabase `products` table. Keep the exported function signatures and `Product` type from `src/lib/schemas.ts` unchanged so none of the pages need rewrites.
2. **Replace `src/lib/media.ts`:**
   Instead of writing WebP buffers to `public/products/<slug>/`, upload the `sharp`-processed WebP buffers directly to a Supabase Storage bucket and return the public image URLs.
3. **Add authentication to `/admin`:**
   Replace the `NODE_ENV === "development"` gate in `src/lib/admin-guard.ts` and `src/proxy.ts` with Supabase Auth session checks so you can manage products directly in production.
