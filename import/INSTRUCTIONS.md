# Zinnorraa Instagram Product Import Instructions

Instagram could not be read automatically because Chrome DevTools remote debugging was not active (`DevToolsActivePort` missing).

You have two options to populate `import/products.csv` and `import/images/`:

## Option A: Let Antigravity extract them automatically
1. Open Google Chrome and enable remote debugging at `chrome://inspect/#remote-debugging` (or start Chrome with `--remote-debugging-port=9222`), and make sure you are logged into `@zinnorraa._` on Instagram if needed.
2. Tell me to retry the Instagram import, and I will capture the 10 most recent single-jewellery posts, download all carousel images, and run the Supabase import for you.

## Option B: Fill `import/products.csv` manually and run the seed script
1. Open `https://www.instagram.com/zinnorraa._/` and pick the 10 most recent single-jewellery posts (skip non-product reels, announcements, reposts, giveaways, and group photos).
2. Save every slide of each post into `D:\websites\Zinnorraa\import\images\` using matching prefixes:
   - Post 1 slides: `product-01-a.jpg`, `product-01-b.jpg`, ...
   - Post 2 slides: `product-02-a.jpg`, `product-02-b.jpg`, ...
   - Up to `product-10-a.jpg` (`.jpg`, `.jpeg`, `.png`, `.webp` are all supported).
3. Add 10 rows to `D:\websites\Zinnorraa\import\products.csv` with these exact columns:
   - `folder_prefix`: e.g. `product-01`
   - `name`: Short product name from the caption or photo
   - `description`: Clean product description (no hashtags, emojis, or promo text)
   - `price`: INR price (number only, e.g. `1490`). If no price is stated on the post or image, enter `0` (the importer will save it as a hidden draft `is_published=false` so you can set the price in `/admin/products` later)
   - `category`: One of `Earrings`, `Necklaces`, `Bracelets`, `Rings`, `Other`
   - `in_stock`: `true` or `false`
   - `source_post_url`: Full Instagram post URL (`https://www.instagram.com/p/.../`)
4. Ensure `.env.local` has `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `OWNER_EMAIL`, and that `supabase/schema.sql` has been executed in your Supabase SQL Editor.
5. Run the idempotent importer:
   ```powershell
   npx tsx scripts/seed-from-import.ts
   ```
6. Once imported and verified, add `import/` to `.gitignore` so raw Instagram exports are not committed.
