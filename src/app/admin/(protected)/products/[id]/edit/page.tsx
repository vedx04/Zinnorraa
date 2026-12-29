import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminProductForm } from "@/components/admin-product-form";
import { requireOwnerOrRedirect } from "@/lib/admin-guard";
import { getProductById } from "@/lib/products";

export const metadata: Metadata = {
  title: "Edit Product",
};

async function AdminEditLoader({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  await connection();
  const { supabase } = await requireOwnerOrRedirect();
  const { id } = await paramsPromise;
  const product = await getProductById(id, supabase);

  if (!product) {
    notFound();
  }

  return <AdminProductForm mode="edit" initialProduct={product} />;
}

export default function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto h-96 max-w-3xl animate-pulse rounded-3xl bg-surface" />
      }
    >
      <AdminEditLoader paramsPromise={params} />
    </Suspense>
  );
}
