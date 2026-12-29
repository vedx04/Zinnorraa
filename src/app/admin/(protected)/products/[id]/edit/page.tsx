import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminProductForm } from "@/components/admin-product-form";
import { requireOwnerOrRedirect } from "@/lib/admin-guard";
import { getProductById } from "@/lib/products";

export const metadata: Metadata = {
  title: "Edit Product",
};

type Params = Promise<{ id: string }>;

async function AdminEditLoader({ params }: { params: Params }) {
  const { supabase } = await requireOwnerOrRedirect();
  const { id } = await params;
  const product = await getProductById(id, supabase);

  if (!product) {
    notFound();
  }

  // Remount when the saved product changes, so preserved form state can't go stale.
  return <AdminProductForm key={JSON.stringify(product)} product={product} />;
}

export default function AdminEditProductPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div className="skeleton mx-auto h-96 max-w-3xl" />}>
      <AdminEditLoader params={params} />
    </Suspense>
  );
}
