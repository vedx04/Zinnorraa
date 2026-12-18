import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductCard } from "@/components/product-card";
import { ProductGridSkeleton } from "@/components/product-grid-skeleton";
import { getCategories, getProducts } from "@/lib/products";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Shop Jewellery",
  description: `Explore Zinnorraa's curated collection of necklaces, earrings, rings, and cuffs. Order directly via WhatsApp.`,
  openGraph: {
    title: `Shop Jewellery | ${SITE_CONFIG.brandName}`,
    description: `Explore Zinnorraa's curated collection of necklaces, earrings, rings, and cuffs.`,
    url: `${SITE_CONFIG.siteUrl}/shop`,
  },
};

async function ShopCatalog({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ category?: string }>;
}) {
  const resolvedParams = await searchParamsPromise;
  const activeCategory = resolvedParams.category?.trim() || "All";

  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts({
      category: activeCategory === "All" ? undefined : activeCategory,
    }),
  ]);

  const filterOptions = ["All", ...categories];

  return (
    <>
      <div
        className="mb-8 flex items-center gap-2 overflow-x-auto pb-2"
        role="navigation"
        aria-label="Filter jewellery by category"
      >
        {filterOptions.map((category) => {
          const isSelected =
            category.toLowerCase() === activeCategory.toLowerCase();
          const href =
            category === "All"
              ? "/shop"
              : `/shop?category=${encodeURIComponent(category)}`;

          return (
            <Link
              key={category}
              href={href}
              aria-current={isSelected ? "page" : undefined}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] transition ${
                isSelected
                  ? "bg-foreground text-card"
                  : "border border-border bg-card text-muted hover:border-foreground hover:text-foreground"
              }`}
            >
              {category}
            </Link>
          );
        })}
      </div>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-16 text-center">
          <p className="font-serif text-3xl text-foreground">
            No pieces found in this category
          </p>
          <p className="mt-2 text-sm text-muted">
            {activeCategory !== "All"
              ? "Try viewing all categories to discover our available pieces."
              : "New jewellery drops are added regularly. Check back soon or follow @zinnorraa._."}
          </p>
          {activeCategory !== "All" && (
            <Link
              href="/shop"
              className="mt-6 inline-flex rounded-full bg-foreground px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-card transition hover:bg-accent"
            >
              View All Pieces
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
          {products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              priority={index < 4}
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
  searchParams: Promise<{ category?: string }>;
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent-hover">
          The Collection
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
          Shop Zinnorraa
        </h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          Curated, small-batch jewellery. Out-of-stock pieces are marked sold out
          until restocked.
        </p>
      </div>

      <Suspense fallback={<ProductGridSkeleton count={8} />}>
        <ShopCatalog searchParamsPromise={searchParams} />
      </Suspense>
    </section>
  );
}
