import type { SupabaseClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag, revalidatePath, revalidateTag } from "next/cache";
import { connection } from "next/server";
import { deleteProductImagesDir, sanitizeSlugBase } from "@/lib/media";
import {
  createProductInputSchema,
  type CreateProductInput,
  type Product,
  productSchema,
  updateProductInputSchema,
  type UpdateProductInput,
} from "@/lib/schemas";
import { createAnonSupabaseClient } from "@/lib/supabase/anon";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface ProductRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number | string;
  images: string[] | null;
  category: string;
  in_stock: boolean;
  is_published: boolean;
  created_at: string;
}

function mapRowToProduct(row: ProductRow): Product {
  return productSchema.parse({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    price: Number(row.price),
    images: row.images ?? [],
    category: row.category,
    inStock: row.in_stock,
    isPublished: row.is_published,
    createdAt: row.created_at,
  });
}

function invalidateProductCaches(slug?: string): void {
  try {
    revalidateTag("products", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/sitemap.xml");
    if (slug) {
      revalidatePath(`/product/${slug}`);
    }
  } catch {
    // No-op when invoked outside a Next.js request context (e.g. CLI seed script)
  }
}

export interface GetProductsOptions {
  includeUnpublished?: boolean;
  category?: string;
}

export async function getProducts(
  options: GetProductsOptions = {}
): Promise<Product[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");

  if (!isSupabaseConfigured()) {
    return [];
  }

  const { includeUnpublished = false, category } = options;
  const supabase = createAnonSupabaseClient();

  let query = supabase
    .from("products")
    .select(
      "id, name, slug, description, price, images, category, in_stock, is_published, created_at"
    )
    .order("created_at", { ascending: false });

  if (!includeUnpublished) {
    query = query.eq("is_published", true);
  }

  if (category && category.toLowerCase() !== "all") {
    query = query.ilike("category", category);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to load products: ${error.message}`);
  }

  return ((data ?? []) as ProductRow[]).map(mapRowToProduct);
}

export async function getAdminProducts(): Promise<Product[]> {
  await connection();
  const supabase = await createServerSupabaseClient();
  return getAdminProductsForApi(supabase);
}

export async function getAdminProductsForApi(
  supabaseClient?: SupabaseClient
): Promise<Product[]> {
  const supabase = supabaseClient ?? (await createServerSupabaseClient());
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, name, slug, description, price, images, category, in_stock, is_published, created_at"
    )
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load admin products: ${error.message}`);
  }

  return ((data ?? []) as ProductRow[]).map(mapRowToProduct);
}

export async function getProductBySlug(
  slug: string,
  options: { includeUnpublished?: boolean } = {}
): Promise<Product | null> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");

  if (!isSupabaseConfigured()) {
    return null;
  }

  const { includeUnpublished = false } = options;
  const supabase = createAnonSupabaseClient();

  let query = supabase
    .from("products")
    .select(
      "id, name, slug, description, price, images, category, in_stock, is_published, created_at"
    )
    .eq("slug", slug);

  if (!includeUnpublished) {
    query = query.eq("is_published", true);
  }

  const { data, error } = await query.maybeSingle();
  if (error) {
    throw new Error(`Failed to load product: ${error.message}`);
  }

  return data ? mapRowToProduct(data as ProductRow) : null;
}

export async function getProductById(
  id: string,
  supabaseClient?: SupabaseClient
): Promise<Product | null> {
  const supabase = supabaseClient ?? (await createServerSupabaseClient());
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, name, slug, description, price, images, category, in_stock, is_published, created_at"
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load product: ${error.message}`);
  }

  return data ? mapRowToProduct(data as ProductRow) : null;
}

export async function getCategories(): Promise<string[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");

  if (!isSupabaseConfigured()) {
    return [];
  }

  const supabase = createAnonSupabaseClient();
  const { data, error } = await supabase
    .from("products")
    .select("category")
    .eq("is_published", true);

  if (error) {
    throw new Error(`Failed to load categories: ${error.message}`);
  }

  const categories = new Set<string>();
  for (const row of data ?? []) {
    if (typeof row.category === "string" && row.category.trim()) {
      categories.add(row.category.trim());
    }
  }
  return Array.from(categories).sort((a, b) => a.localeCompare(b));
}

export async function generateUniqueSlug(
  name: string,
  excludeId?: string,
  supabaseClient?: SupabaseClient
): Promise<string> {
  const base = sanitizeSlugBase(name);
  const supabase = supabaseClient ?? (await createServerSupabaseClient());

  let query = supabase
    .from("products")
    .select("id, slug")
    .like("slug", `${base}%`);

  if (excludeId) {
    query = query.neq("id", excludeId);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to check product slug: ${error.message}`);
  }

  const taken = new Set((data ?? []).map((row) => String(row.slug)));
  if (!taken.has(base)) {
    return base;
  }

  let counter = 2;
  while (taken.has(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}

export async function createProduct(
  input: CreateProductInput & { slug?: string },
  supabaseClient?: SupabaseClient
): Promise<Product> {
  const parsed = createProductInputSchema.parse(input);
  const supabase = supabaseClient ?? (await createServerSupabaseClient());

  const slug = input.slug
    ? await generateUniqueSlug(input.slug, undefined, supabase)
    : await generateUniqueSlug(parsed.name, undefined, supabase);

  const { data, error } = await supabase
    .from("products")
    .insert({
      name: parsed.name,
      slug,
      description: parsed.description,
      price: Math.round(parsed.price * 100) / 100,
      images: parsed.images,
      category: parsed.category,
      in_stock: parsed.inStock,
      is_published: parsed.isPublished,
    })
    .select(
      "id, name, slug, description, price, images, category, in_stock, is_published, created_at"
    )
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to create product");
  }

  const created = mapRowToProduct(data as ProductRow);
  invalidateProductCaches(created.slug);
  return created;
}

export async function updateProduct(
  id: string,
  input: UpdateProductInput,
  supabaseClient?: SupabaseClient
): Promise<Product | null> {
  const parsed = updateProductInputSchema.parse(input);
  const supabase = supabaseClient ?? (await createServerSupabaseClient());

  const existing = await getProductById(id, supabase);
  if (!existing) {
    return null;
  }

  const nextPublished =
    parsed.isPublished !== undefined
      ? parsed.isPublished
      : existing.isPublished;
  const nextPrice =
    parsed.price !== undefined
      ? Math.round(parsed.price * 100) / 100
      : existing.price;

  if (nextPublished && nextPrice <= 0) {
    throw new Error("Published products must have a price greater than ₹0");
  }

  const updatePayload: Record<string, unknown> = {};
  if (parsed.name !== undefined) updatePayload.name = parsed.name;
  if (parsed.description !== undefined)
    updatePayload.description = parsed.description;
  if (parsed.price !== undefined) updatePayload.price = nextPrice;
  if (parsed.images !== undefined) updatePayload.images = parsed.images;
  if (parsed.category !== undefined) updatePayload.category = parsed.category;
  if (parsed.inStock !== undefined) updatePayload.in_stock = parsed.inStock;
  if (parsed.isPublished !== undefined)
    updatePayload.is_published = parsed.isPublished;

  const { data, error } = await supabase
    .from("products")
    .update(updatePayload)
    .eq("id", id)
    .select(
      "id, name, slug, description, price, images, category, in_stock, is_published, created_at"
    )
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  if (!data) {
    return null;
  }

  const updated = mapRowToProduct(data as ProductRow);
  invalidateProductCaches(updated.slug);
  return updated;
}

export async function deleteProduct(
  id: string,
  supabaseClient?: SupabaseClient
): Promise<Product | null> {
  const supabase = supabaseClient ?? (await createServerSupabaseClient());
  const { data, error } = await supabase
    .from("products")
    .delete()
    .eq("id", id)
    .select(
      "id, name, slug, description, price, images, category, in_stock, is_published, created_at"
    )
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  if (!data) {
    return null;
  }

  const removed = mapRowToProduct(data as ProductRow);
  await deleteProductImagesDir(removed.slug, supabase).catch(() => undefined);
  invalidateProductCaches(removed.slug);
  return removed;
}
