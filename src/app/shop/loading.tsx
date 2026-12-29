import { ProductGridSkeleton } from "@/components/product-grid-skeleton";

export default function ShopLoading() {
  return (
    <section className="container-page py-8 sm:py-14">
      <div className="skeleton mb-8 h-20 max-w-sm" />
      <ProductGridSkeleton count={8} />
    </section>
  );
}
