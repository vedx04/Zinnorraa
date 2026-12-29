import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductGallery } from "@/components/product-gallery";
import { formatINR } from "@/lib/format";
import { getProductBySlug } from "@/lib/products";
import { SITE_CONFIG } from "@/lib/site";
import ProductLoading from "./loading";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: "Piece Not Found" };
  }

  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: `${product.name} | ${SITE_CONFIG.brandName}`,
      description: product.description,
      url: `${SITE_CONFIG.siteUrl}/product/${product.slug}`,
      images: product.images.slice(0, 1),
    },
  };
}

async function ProductDetail({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return (
    <div className="container-page py-6 sm:py-14">
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-muted"
      >
        <Link href="/shop" className="py-2 hover:text-foreground">
          Shop
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={`/shop?category=${encodeURIComponent(product.category)}`}
          className="py-2 hover:text-foreground"
        >
          {product.category}
        </Link>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <ProductGallery
          key={product.id}
          images={product.images}
          productName={product.name}
          inStock={product.inStock}
        />

        <div className="flex min-w-0 flex-col justify-center">
          <p className="eyebrow">{product.category}</p>
          <h1 className="page-title mt-2">{product.name}</h1>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <p className="text-2xl font-semibold">{formatINR(product.price)}</p>
            <span
              className={`badge ${
                product.inStock
                  ? "border border-border bg-surface"
                  : "bg-foreground text-card"
              }`}
            >
              {product.inStock ? "In stock" : "Sold out"}
            </span>
          </div>

          <p className="mt-6 whitespace-pre-line border-t border-border pt-6 text-sm leading-relaxed text-muted sm:text-base">
            {product.description}
          </p>

          <div className="mt-8">
            <AddToCartButton key={product.id} product={product} />
          </div>

          <div className="mt-8 rounded-2xl border border-border bg-surface/60 p-5 text-xs leading-relaxed text-muted">
            <p className="font-semibold uppercase tracking-[0.16em] text-foreground">
              Direct WhatsApp Ordering
            </p>
            <p className="mt-2">
              Add pieces to your bag and place your order on WhatsApp. We confirm
              availability, dispatch, and payment options personally.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<ProductLoading />}>
      <ProductDetail params={params} />
    </Suspense>
  );
}
