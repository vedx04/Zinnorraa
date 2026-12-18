"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatINR, type Product } from "@/lib/schemas";

interface AdminProductTableProps {
  initialProducts: Product[];
}

export function AdminProductTable({ initialProducts }: AdminProductTableProps) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleToggle = async (
    product: Product,
    patch: { isPublished?: boolean; inStock?: boolean }
  ) => {
    setBusyId(product.id);
    setErrorMessage(null);

    try {
      const response = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = (await response.json()) as {
        product?: Product;
        error?: string;
      };
      if (!response.ok || !data.product) {
        throw new Error(data.error || "Failed to update product");
      }
      setProducts((prev) =>
        prev.map((item) => (item.id === product.id ? data.product! : item))
      );
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to update product"
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!confirmDelete) {
      return;
    }
    const target = confirmDelete;
    setBusyId(target.id);
    setErrorMessage(null);

    try {
      const response = await fetch(`/api/admin/products/${target.id}`, {
        method: "DELETE",
      });
      const data = (await response.json()) as {
        deleted?: boolean;
        error?: string;
      };
      if (!response.ok) {
        throw new Error(data.error || "Failed to delete product");
      }
      setProducts((prev) => prev.filter((item) => item.id !== target.id));
      setConfirmDelete(null);
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to delete product"
      );
    } finally {
      setBusyId(null);
    }
  };

  if (products.length === 0) {
    return (
      <div className="rounded-3xl border border-border bg-card px-6 py-16 text-center">
        <h2 className="font-serif text-3xl font-medium text-foreground">
          No products in catalogue yet
        </h2>
        <p className="mt-2 text-sm text-muted">
          Add your first jewellery piece with photos, pricing, and category.
        </p>
        <Link
          href="/admin/products/new"
          className="mt-6 inline-flex rounded-full bg-foreground px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-card transition hover:bg-accent"
        >
          + Add First Product
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {errorMessage && (
        <div
          role="alert"
          className="rounded-2xl border border-red-300 bg-red-50 px-5 py-3 text-xs text-red-800"
        >
          {errorMessage}
        </div>
      )}

      <div className="divide-y divide-border overflow-hidden rounded-3xl border border-border bg-card">
        {products.map((product) => {
          const isBusy = busyId === product.id;

          return (
            <div
              key={product.id}
              className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="flex items-start gap-4">
                <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-surface">
                  {product.images[0] ? (
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : null}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                      {product.category}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                        product.isPublished
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-stone-200 text-stone-700"
                      }`}
                    >
                      {product.isPublished ? "Published" : "Hidden"}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                        product.inStock
                          ? "bg-amber-100 text-amber-900"
                          : "bg-foreground text-card"
                      }`}
                    >
                      {product.inStock ? "In stock" : "Sold out"}
                    </span>
                  </div>

                  <h2 className="mt-1 font-serif text-xl font-medium text-foreground">
                    {product.name}
                  </h2>
                  <p className="mt-0.5 text-sm font-medium text-foreground">
                    {formatINR(product.price)}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    Slug: <code>{product.slug}</code> &middot;{" "}
                    {product.images.length}{" "}
                    {product.images.length === 1 ? "image" : "images"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/admin/products/${product.id}/edit`}
                  className="rounded-full border border-border px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-foreground transition hover:border-foreground"
                >
                  Edit
                </Link>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() =>
                    handleToggle(product, {
                      isPublished: !product.isPublished,
                    })
                  }
                  className="rounded-full border border-border px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-foreground transition hover:border-foreground disabled:opacity-50"
                >
                  {product.isPublished ? "Hide" : "Unhide"}
                </button>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() =>
                    handleToggle(product, { inStock: !product.inStock })
                  }
                  className="rounded-full border border-border px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-foreground transition hover:border-foreground disabled:opacity-50"
                >
                  {product.inStock ? "Mark Sold Out" : "Mark In Stock"}
                </button>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => setConfirmDelete(product)}
                  className="rounded-full border border-red-300 px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f1a16]/50 px-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
        >
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-xl">
            <h3
              id="delete-dialog-title"
              className="font-serif text-2xl font-medium text-foreground"
            >
              Delete &ldquo;{confirmDelete.name}&rdquo;?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              This will permanently remove the product from{" "}
              <code>data/products.json</code> and delete its image folder under{" "}
              <code>public/products/{confirmDelete.slug}/</code>.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                disabled={busyId === confirmDelete.id}
                className="rounded-full border border-border px-5 py-2.5 text-xs font-medium uppercase tracking-[0.15em] text-foreground hover:border-foreground"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirmed}
                disabled={busyId === confirmDelete.id}
                className="rounded-full bg-red-700 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.15em] text-white transition hover:bg-red-800 disabled:opacity-50"
              >
                {busyId === confirmDelete.id ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
