import { Suspense } from "react";
import { AdminProductTable } from "@/components/admin-product-table";
import { assertAdminPageOrNotFound } from "@/lib/admin-guard";
import { getAdminProducts } from "@/lib/products";

async function AdminProductsLoader() {
  const products = await getAdminProducts();
  return <AdminProductTable initialProducts={products} />;
}

export default function AdminProductsPage() {
  assertAdminPageOrNotFound();

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium text-foreground sm:text-4xl">
            Manage Products
          </h1>
          <p className="mt-1 text-sm text-muted">
            Create, edit, hide, mark sold out, or delete products from your
            local catalogue.
          </p>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="space-y-3">
            <div className="h-28 animate-pulse rounded-3xl bg-surface" />
            <div className="h-28 animate-pulse rounded-3xl bg-surface" />
          </div>
        }
      >
        <AdminProductsLoader />
      </Suspense>
    </section>
  );
}
