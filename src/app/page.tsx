import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ProductCard } from "@/components/product-card";
import { ProductGridSkeleton } from "@/components/product-grid-skeleton";
import { getProducts } from "@/lib/products";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: `${SITE_CONFIG.brandName} — Warm Sculptural Jewellery`,
  description: SITE_CONFIG.description,
  openGraph: {
    title: `${SITE_CONFIG.brandName} — Warm Sculptural Jewellery`,
    description: SITE_CONFIG.description,
    url: SITE_CONFIG.siteUrl,
  },
};

async function NewArrivalsSection() {
  const products = await getProducts();
  const arrivals = products.slice(0, 4);

  if (arrivals.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center">
        <p className="font-serif text-2xl text-foreground">
          New collection arriving soon
        </p>
        <p className="mt-2 text-sm text-muted">
          Follow {SITE_CONFIG.instagramHandle} on Instagram for launch drops.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
      {arrivals.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          priority={index < 2}
        />
      ))}
    </div>
  );
}

async function HeroSpotlight() {
  const products = await getProducts();
  const featured = products[0];

  if (!featured || !featured.images[0]) {
    return (
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-border bg-surface p-8 flex flex-col items-center justify-center text-center">
        <span className="font-serif text-4xl tracking-[0.2em] text-accent uppercase">
          Zinnorraa
        </span>
        <p className="mt-3 text-xs uppercase tracking-[0.24em] text-muted">
          Warm Gold &amp; Heirloom Silhouettes
        </p>
      </div>
    );
  }

  return (
    <Link
      href={`/product/${featured.slug}`}
      className="group relative block aspect-[4/5] w-full overflow-hidden rounded-3xl border border-border bg-surface shadow-sm"
    >
      <Image
        src={featured.images[0]}
        alt={featured.name}
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 45vw"
        className="object-cover transition duration-700 group-hover:scale-[1.03]"
      />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1f1a16]/65 via-[#1f1a16]/20 to-transparent p-6 text-card">
        <p className="text-[11px] uppercase tracking-[0.22em] text-card/80">
          Featured Piece
        </p>
        <p className="mt-1 font-serif text-2xl">{featured.name}</p>
      </div>
    </Link>
  );
}

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="border-b border-border bg-gradient-to-b from-surface/70 to-background">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-accent-hover">
              Zinnorraa Studio &middot; Handcrafted Jewellery
            </p>
            <h1 className="mt-4 font-serif text-4xl font-medium leading-[1.08] tracking-tight text-foreground sm:text-6xl">
              Warm gold silhouettes made to linger on skin.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              Thoughtfully curated necklaces, earrings, rings, and cuffs designed
              to move effortlessly from sunlit everyday rituals to festive
              evenings.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center rounded-full bg-foreground px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-card transition hover:bg-accent"
              >
                Shop Collection
              </Link>
              <a
                href={SITE_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full border border-border bg-card px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-foreground transition hover:border-accent hover:text-accent-hover"
              >
                {SITE_CONFIG.instagramHandle}
              </a>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-border/80 pt-6 max-w-lg">
              <div>
                <p className="font-serif text-xl font-medium text-foreground">
                  Curated
                </p>
                <p className="mt-0.5 text-xs text-muted">Small-batch drops</p>
              </div>
              <div>
                <p className="font-serif text-xl font-medium text-foreground">
                  Direct
                </p>
                <p className="mt-0.5 text-xs text-muted">Personal WhatsApp care</p>
              </div>
              <div>
                <p className="font-serif text-xl font-medium text-foreground">
                  Pan-India
                </p>
                <p className="mt-0.5 text-xs text-muted">Tracked dispatch</p>
              </div>
            </div>
          </div>

          <div className="mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none">
            <Suspense
              fallback={
                <div className="aspect-[4/5] w-full animate-pulse rounded-3xl bg-surface" />
              }
            >
              <HeroSpotlight />
            </Suspense>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent-hover">
              Just Landed
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground underline underline-offset-4 transition hover:text-accent-hover"
          >
            View All Pieces &rarr;
          </Link>
        </div>

        <Suspense fallback={<ProductGridSkeleton count={4} />}>
          <NewArrivalsSection />
        </Suspense>
      </section>

      {/* Brand Story */}
      <section
        id="story"
        className="border-y border-border bg-surface/60 py-14 sm:py-20"
      >
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent-hover">
              Our Story
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium leading-tight tracking-tight text-foreground sm:text-4xl">
              Jewellery shaped by warmth, restraint, and quiet glow.
            </h2>
          </div>
          <div className="space-y-4 text-sm leading-relaxed text-muted sm:text-base lg:col-span-7">
            <p>
              Zinnorraa began with a simple wish: to craft pieces that carry the
              soul of traditional Indian adornment while feeling weightless and
              modern enough for daily wear.
            </p>
            <p>
              Every drop is curated in limited batches—pairing soft brushed gold
              textures, sculptural curves, and luminous pearls. When you order
              with us, you connect directly with our studio on WhatsApp so every
              parcel is packed and checked with personal care.
            </p>
          </div>
        </div>
      </section>

      {/* Instagram Banner */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl border border-border bg-card px-6 py-10 text-center sm:flex-row sm:px-10 sm:text-left">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent-hover">
              Join Our Community
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-foreground">
              Styling notes &amp; fresh drops on Instagram
            </h2>
            <p className="mt-2 max-w-lg text-sm text-muted">
              See close-up videos, natural light try-ons, and restock alerts at{" "}
              <span className="font-medium text-foreground">
                {SITE_CONFIG.instagramHandle}
              </span>
              .
            </p>
          </div>
          <a
            href={SITE_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 rounded-full bg-foreground px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-card transition hover:bg-accent"
          >
            Follow {SITE_CONFIG.instagramHandle}
          </a>
        </div>
      </section>
    </div>
  );
}
