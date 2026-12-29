import { Suspense } from "react";
import { AdminProductForm } from "@/components/admin-product-form";
import { requireOwnerOrRedirect } from "@/lib/admin-guard";

async function ProtectedNewProduct() {
  await requireOwnerOrRedirect();
  return <AdminProductForm />;
}

export default function AdminNewProductPage() {
  return (
    <Suspense fallback={<div className="skeleton mx-auto h-96 max-w-3xl" />}>
      <ProtectedNewProduct />
    </Suspense>
  );
}
