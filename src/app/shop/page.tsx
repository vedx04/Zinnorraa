import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { ProductCard } from "@/components/product-card";
import { ProductGridSkeleton } from "@/components/product-grid-skeleton";
import { getProducts } from "@/lib/products";
import { SITE_CONFIG } from "@/lib/site";

const description =
  "Explore Zinnorraa's curated collection of necklaces, earrings, rings, and bracelets. Order directly via WhatsApp.";

export const metadata: Metadata = {
  title: "Shop Jewellery",
  description,
  openGraph: {
    title: `Shop Jewellery | ${SITE_CONFIG.brandName}`,
    description,
    url: `${SITE_CONFIG.siteUrl}/shop`,
  },
};

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function shopHref(params: Record<string, string>): string {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value)
  ).toString();
  return query ? `/shop?${query}` : "/shop";
}

async function ShopCatalog({ searchParams }: { searchParams: SearchParams }) {
  const raw = await searchParams;
  const read = (key: string) => {
    const value = raw[key];
    return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
  };
  const category = read("category");
  const q = read("q");
  const sort = read("sort");
  const activeSort = SORT_OPTIONS.some((option) => option.value === sort)
    ? sort
    : "newest";

  const allProducts = await getProducts();
  const categories = [...new Set(allProducts.map((p) => p.category))].sort();
  const needle = q.toLowerCase();
  const products = allProducts.filter(
    (product) =>
      (!category ||
        product.category.toLowerCase() === category.toLowerCase()) &&
      `${product.name} ${product.category} ${product.description}`
        .toLowerCase()
        .includes(needle)
  );
  if (activeSort !== "newest") {
    const direction = activeSort === "price-asc" ? 1 : -1;
    products.sort((a, b) => (a.price - b.price) * direction);
  }

  return (
    <>
      <Form action="/shop" className="mb-4 flex gap-2">
        {category && <input type="hidden" name="category" value={category} />}
        {activeSort !== "newest" && (
          <input type="hidden" name="sort" value={activeSort} />
        )}
        <input
          key={q}
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search jewellery"
          aria-label="Search jewellery"
          className="field"
        />
        <button type="submit" className="btn btn-primary">
          Search
        </button>
      </Form>

      <nav
        aria-label="Filter by category"
        className="flex gap-2 overflow-x-auto pb-2"
      >
        {["", ...categories].map((option) => {
          const active = option.toLowerCase() === category.toLowerCase();
          return (
            <Link
              key={option || "all"}
              href={shopHref({ category: option, q, sort })}
              aria-current={active ? "page" : undefined}
              className={`chip ${active ? "chip-active" : ""}`}
            >
              {option || "All"}
            </Link>
          );
        })}
      </nav>

      <nav
        aria-label="Sort products"
        className="mt-2 flex items-center gap-2 overflow-x-auto pb-2"
      >
        <span className="shrink-0 text-xs text-muted">Sort</span>
        {SORT_OPTIONS.map((option) => {
          const active = option.value === activeSort;
          return (
            <Link
              key={option.value}
              href={shopHref({
                category,
                q,
                sort: option.value === "newest" ? "" : option.value,
              })}
              aria-current={active ? "true" : undefined}
              className={`chip ${active ? "chip-active" : ""}`}
            >
              {option.label}
            </Link>
          );
        })}
      </nav>

      <p className="mb-5 mt-3 text-xs text-muted">
        {products.length} {products.length === 1 ? "piece" : "pieces"}
      </p>

      {products.length === 0 ? (
        <div className="card px-6 py-16 text-center">
          <p className="font-serif text-3xl">No pieces found</p>
          <p className="mt-2 text-sm text-muted">
            {category || q
              ? "Try a different search or view the whole collection."
              : `New drops are added regularly. Follow ${SITE_CONFIG.instagramHandle}.`}
          </p>
          {(category || q) && (
            <Link href="/shop" className="btn btn-primary mt-6">
              View All Pieces
            </Link>
          )}
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              eager={index < 4}
            />
          ))}
        </div>
      )}
    </>
  );
}

export default function ShopPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <section className="container-page py-8 sm:py-14">
      <div className="mb-6 border-b border-border pb-5">
        <p className="eyebrow">The Collection</p>
        <h1 className="page-title mt-2">Shop Zinnorraa</h1>
      </div>
      <Suspense fallback={<ProductGridSkeleton count={8} />}>
        <ShopCatalog searchParams={searchParams} />
      </Suspense>
    </section>
  );
}
