import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { cacheLife, cacheTag, revalidatePath, revalidateTag } from "next/cache";
import { connection } from "next/server";
import { z } from "zod";
import { deleteProductImagesDir, sanitizeSlugBase } from "@/lib/media";
import {
  createProductInputSchema,
  type CreateProductInput,
  type Product,
  productSchema,
  updateProductInputSchema,
  type UpdateProductInput,
} from "@/lib/schemas";

const DATA_DIR = path.resolve(process.cwd(), "data");
const PRODUCTS_FILE = path.resolve(DATA_DIR, "products.json");
const productListSchema = z.array(productSchema);

let writeQueue: Promise<void> = Promise.resolve();

async function ensureProductsFileExists(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(PRODUCTS_FILE);
  } catch {
    await fs.writeFile(PRODUCTS_FILE, "[]\n", "utf8");
  }
}

async function readProductsFromDisk(): Promise<Product[]> {
  await ensureProductsFileExists();
  const raw = await fs.readFile(PRODUCTS_FILE, "utf8");
  const trimmed = raw.trim();
  if (!trimmed) {
    return [];
  }
  const parsed = JSON.parse(trimmed) as unknown;
  return productListSchema.parse(parsed);
}

async function writeProductsToDisk(products: Product[]): Promise<void> {
  const validated = productListSchema.parse(products);
  const runWrite = async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tempFile = path.resolve(
      DATA_DIR,
      `products.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp`
    );
    await fs.writeFile(
      tempFile,
      `${JSON.stringify(validated, null, 2)}\n`,
      "utf8"
    );
    await fs.rename(tempFile, PRODUCTS_FILE);
  };

  const next = writeQueue.then(runWrite, runWrite);
  writeQueue = next.catch(() => undefined);
  await next;
}

function sortProductsNewestFirst(products: Product[]): Product[] {
  return [...products].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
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

  const { includeUnpublished = false, category } = options;
  const allProducts = await readProductsFromDisk();

  const filtered = allProducts.filter((product) => {
    if (!includeUnpublished && !product.isPublished) {
      return false;
    }
    if (
      category &&
      category.toLowerCase() !== "all" &&
      product.category.toLowerCase() !== category.toLowerCase()
    ) {
      return false;
    }
    return true;
  });

  return sortProductsNewestFirst(filtered);
}

export async function getAdminProducts(): Promise<Product[]> {
  await connection();
  const allProducts = await readProductsFromDisk();
  return sortProductsNewestFirst(allProducts);
}

export async function getAdminProductsForApi(): Promise<Product[]> {
  const allProducts = await readProductsFromDisk();
  return sortProductsNewestFirst(allProducts);
}

export async function getProductBySlug(
  slug: string,
  options: { includeUnpublished?: boolean } = {}
): Promise<Product | null> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");

  const { includeUnpublished = false } = options;
  const allProducts = await readProductsFromDisk();
  const product = allProducts.find((item) => item.slug === slug);

  if (!product) {
    return null;
  }
  if (!includeUnpublished && !product.isPublished) {
    return null;
  }
  return product;
}

export async function getProductById(id: string): Promise<Product | null> {
  const allProducts = await readProductsFromDisk();
  return allProducts.find((item) => item.id === id) ?? null;
}

export async function getCategories(): Promise<string[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");

  const products = await readProductsFromDisk();
  const categories = new Set<string>();
  for (const product of products) {
    if (product.isPublished) {
      categories.add(product.category);
    }
  }
  return Array.from(categories).sort((a, b) => a.localeCompare(b));
}

export async function generateUniqueSlug(
  name: string,
  excludeId?: string
): Promise<string> {
  const base = sanitizeSlugBase(name);
  const products = await readProductsFromDisk();
  const taken = new Set(
    products.filter((p) => p.id !== excludeId).map((p) => p.slug)
  );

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
  input: CreateProductInput & { slug?: string }
): Promise<Product> {
  const parsed = createProductInputSchema.parse(input);
  const products = await readProductsFromDisk();

  const slug = input.slug
    ? await generateUniqueSlug(input.slug)
    : await generateUniqueSlug(parsed.name);

  const newProduct: Product = productSchema.parse({
    id: crypto.randomUUID(),
    name: parsed.name,
    slug,
    description: parsed.description,
    price: Math.round(parsed.price * 100) / 100,
    images: parsed.images,
    category: parsed.category,
    inStock: parsed.inStock,
    isPublished: parsed.isPublished,
    createdAt: new Date().toISOString(),
  });

  products.push(newProduct);
  await writeProductsToDisk(products);
  invalidateProductCaches(newProduct.slug);
  return newProduct;
}

export async function updateProduct(
  id: string,
  input: UpdateProductInput
): Promise<Product | null> {
  const parsed = updateProductInputSchema.parse(input);
  const products = await readProductsFromDisk();
  const index = products.findIndex((item) => item.id === id);

  if (index === -1) {
    return null;
  }

  const existing = products[index];
  const updated: Product = productSchema.parse({
    ...existing,
    ...parsed,
    price:
      parsed.price !== undefined
        ? Math.round(parsed.price * 100) / 100
        : existing.price,
  });

  products[index] = updated;
  await writeProductsToDisk(products);
  invalidateProductCaches(updated.slug);
  return updated;
}

export async function deleteProduct(id: string): Promise<Product | null> {
  const products = await readProductsFromDisk();
  const index = products.findIndex((item) => item.id === id);

  if (index === -1) {
    return null;
  }

  const [removed] = products.splice(index, 1);
  await writeProductsToDisk(products);
  await deleteProductImagesDir(removed.slug);
  invalidateProductCaches(removed.slug);
  return removed;
}
