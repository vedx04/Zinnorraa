import type { SupabaseClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag, revalidateTag } from "next/cache";
import { ApiError } from "@/lib/api";
import { removeProductImages, slugify } from "@/lib/media";
import type { Product, ProductFields } from "@/lib/schemas";
import { createAnonSupabaseClient } from "@/lib/supabase/anon";
import { isSupabaseConfigured } from "@/lib/supabase/env";

const COLUMNS =
  "id, name, slug, description, price, images, category, in_stock, is_published, created_at";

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

function toProduct(row: ProductRow): Product {
  return {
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
  };
}

function toRow(fields: Partial<ProductFields> & { images?: string[] }) {
  // Supabase drops undefined keys, so partial updates only touch what was sent.
  return {
    name: fields.name,
    description: fields.description,
    price:
      fields.price === undefined
        ? undefined
        : Math.round(fields.price * 100) / 100,
    images: fields.images,
    category: fields.category,
    in_stock: fields.inStock,
    is_published: fields.isPublished,
  };
}

function invalidateProducts() {
  revalidateTag("products", { expire: 0 });
}

/** Published products, newest first. */
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");

  if (!isSupabaseConfigured()) {
    return [];
  }

  const { data, error } = await createAnonSupabaseClient()
    .from("products")
    .select(COLUMNS)
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load products: ${error.message}`);
  }
  return (data as ProductRow[]).map(toProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const products = await getProducts();
  return products.find((product) => product.slug === slug) ?? null;
}

export async function getAdminProducts(
  supabase: SupabaseClient
): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select(COLUMNS)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load products: ${error.message}`);
  }
  return (data as ProductRow[]).map(toProduct);
}

export async function getProductById(
  id: string,
  supabase: SupabaseClient
): Promise<Product | null> {
  const { data, error } = await supabase
    .from("products")
    .select(COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load product: ${error.message}`);
  }
  return data ? toProduct(data as ProductRow) : null;
}

export async function generateUniqueSlug(
  name: string,
  supabase: SupabaseClient
): Promise<string> {
  const base = slugify(name) || "jewellery-piece";
  const { data, error } = await supabase
    .from("products")
    .select("slug")
    .like("slug", `${base}%`);

  if (error) {
    throw new Error(`Failed to check product URL: ${error.message}`);
  }

  const taken = new Set(data.map((row) => String(row.slug)));
  let slug = base;
  for (let counter = 2; taken.has(slug); counter += 1) {
    slug = `${base}-${counter}`;
  }
  return slug;
}

export async function createProduct(
  input: ProductFields & { slug: string; images: string[] },
  supabase: SupabaseClient
): Promise<Product> {
  const { data, error } = await supabase
    .from("products")
    .insert({ ...toRow(input), slug: input.slug })
    .select(COLUMNS)
    .single();

  if (error) {
    throw new Error(error.message);
  }
  invalidateProducts();
  return toProduct(data as ProductRow);
}

export async function updateProduct(
  id: string,
  input: Partial<ProductFields> & { images?: string[] },
  supabase: SupabaseClient
): Promise<Product> {
  const { data, error } = await supabase
    .from("products")
    .update(toRow(input))
    .eq("id", id)
    .select(COLUMNS)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  if (!data) {
    throw new ApiError("Product not found", 404);
  }
  invalidateProducts();
  return toProduct(data as ProductRow);
}

export async function deleteProduct(
  id: string,
  supabase: SupabaseClient
): Promise<void> {
  const { data, error } = await supabase
    .from("products")
    .delete()
    .eq("id", id)
    .select("images")
    .maybeSingle();

  if (error?.code === "23503") {
    throw new ApiError(
      "This product is part of a past order, so the database is blocking deletion. Run supabase/allow-delete.sql once in the Supabase SQL Editor, or hide the product instead.",
      409,
      "HAS_ORDERS"
    );
  }
  if (error) {
    throw new Error(error.message);
  }
  if (!data) {
    throw new ApiError("Product not found", 404);
  }

  await removeProductImages((data.images as string[] | null) ?? [], supabase);
  invalidateProducts();
}
