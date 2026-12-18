import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminProductForm } from "@/components/admin-product-form";
import { assertAdminPageOrNotFound } from "@/lib/admin-guard";
import { getProductById } from "@/lib/products";
import { connection } from "next/server";

async function AdminEditLoader({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await paramsPromise;
  const product = await getProductById(id);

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
  assertAdminPageOrNotFound();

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
