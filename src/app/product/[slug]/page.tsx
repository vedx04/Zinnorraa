import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductGallery } from "@/components/product-gallery";
import { getProductBySlug } from "@/lib/products";
import { formatINR } from "@/lib/schemas";
import { SITE_CONFIG } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Piece Not Found",
    };
  }

  const primaryImage = product.images[0];

  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: `${product.name} | ${SITE_CONFIG.brandName}`,
      description: product.description,
      url: `${SITE_CONFIG.siteUrl}/product/${product.slug}`,
      images: primaryImage ? [{ url: primaryImage, alt: product.name }] : [],
    },
  };
}

async function ProductDetailContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  const { slug } = await paramsPromise;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-14">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-muted"
      >
        <Link href="/shop" className="hover:text-foreground">
          Shop
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={`/shop?category=${encodeURIComponent(product.category)}`}
          className="hover:text-foreground"
        >
          {product.category}
        </Link>
      </nav>

      <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-6">
          <ProductGallery
            images={product.images}
            productName={product.name}
            inStock={product.inStock}
          />
        </div>

        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent-hover">
            {product.category}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium leading-tight tracking-tight text-foreground sm:text-5xl">
            {product.name}
          </h1>

          <div className="mt-4 flex items-center gap-3">
            <p className="text-2xl font-semibold text-foreground">
              {formatINR(product.price)}
            </p>
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] ${
                product.inStock
                  ? "bg-surface text-foreground border border-border"
                  : "bg-foreground text-card"
              }`}
            >
              {product.inStock ? "In stock" : "Sold out"}
            </span>
          </div>

          <div className="mt-6 border-t border-border pt-6">
            <p className="whitespace-pre-line text-sm leading-relaxed text-muted sm:text-base">
              {product.description}
            </p>
          </div>

          <div className="mt-8">
            <AddToCartButton product={product} />
          </div>

          <div className="mt-8 rounded-2xl border border-border bg-surface/60 p-5 text-xs leading-relaxed text-muted space-y-2">
            <p className="font-semibold uppercase tracking-[0.16em] text-foreground">
              Direct WhatsApp Ordering
            </p>
            <p>
              Add pieces to your bag and place your order directly on WhatsApp
              with Zinnorraa. We confirm availability, dispatch timelines, and
              payment options personally.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="aspect-[4/5] animate-pulse rounded-2xl bg-surface lg:col-span-6" />
            <div className="space-y-4 lg:col-span-6">
              <div className="h-4 w-24 animate-pulse rounded bg-surface" />
              <div className="h-10 w-3/4 animate-pulse rounded bg-surface" />
              <div className="h-7 w-28 animate-pulse rounded bg-surface" />
              <div className="h-32 w-full animate-pulse rounded bg-surface" />
            </div>
          </div>
        </div>
      }
    >
      <ProductDetailContent paramsPromise={params} />
    </Suspense>
  );
}
