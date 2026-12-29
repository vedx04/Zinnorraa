import { Suspense } from "react";
import { AdminProductTable } from "@/components/admin-product-table";
import { requireOwnerOrRedirect } from "@/lib/admin-guard";
import { getAdminProducts } from "@/lib/products";

async function AdminProductsLoader() {
  const { supabase } = await requireOwnerOrRedirect();
  return <AdminProductTable products={await getAdminProducts(supabase)} />;
}

export default function AdminProductsPage() {
  return (
    <section>
      <h1 className="section-title mb-6">Manage Products</h1>
      <Suspense fallback={<div className="skeleton h-44" />}>
        <AdminProductsLoader />
      </Suspense>
    </section>
  );
}
