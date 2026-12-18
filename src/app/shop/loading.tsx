import { ProductGridSkeleton } from "@/components/product-grid-skeleton";

export default function ShopLoading() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 border-b border-border pb-6">
        <div className="h-3 w-28 animate-pulse rounded bg-surface" />
        <div className="mt-3 h-10 w-64 animate-pulse rounded bg-surface" />
        <div className="mt-3 h-4 w-80 max-w-full animate-pulse rounded bg-surface" />
      </div>
      <ProductGridSkeleton count={8} />
    </section>
  );
}
