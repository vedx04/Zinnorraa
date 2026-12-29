"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { apiRequest, errorMessage, RequestError } from "@/lib/api-client";
import { formatINR } from "@/lib/format";
import type { Product } from "@/lib/schemas";

const STATUS_FILTERS: Record<string, (product: Product) => boolean> = {
  "All statuses": () => true,
  Published: (product) => product.isPublished,
  Hidden: (product) => !product.isPublished,
  "In stock": (product) => product.inStock,
  "Sold out": (product) => !product.inStock,
};

export function AdminProductTable({ products }: { products: Product[] }) {
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<{
    product: Product;
    error: string | null;
    blocked: boolean;
  } | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("All statuses");

  const categories = [...new Set(products.map((p) => p.category))].sort();
  const needle = query.trim().toLowerCase();
  const visible = products.filter(
    (product) =>
      product.name.toLowerCase().includes(needle) &&
      (!category || product.category === category) &&
      STATUS_FILTERS[status](product)
  );

  const refresh = () => startTransition(() => router.refresh());

  const toggle = async (
    product: Product,
    patch: { isPublished?: boolean; inStock?: boolean }
  ) => {
    setBusyId(product.id);
    setError(null);
    try {
      await apiRequest(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        json: patch,
      });
      refresh();
    } catch (caught) {
      setError(`${product.name}: ${errorMessage(caught)}`);
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) {
      return;
    }
    const { product } = deleting;
    setBusyId(product.id);
    setDeleting({ product, error: null, blocked: false });
    try {
      await apiRequest(`/api/admin/products/${product.id}`, {
        method: "DELETE",
      });
      setDeleting(null);
      refresh();
    } catch (caught) {
      setDeleting({
        product,
        error: errorMessage(caught),
        blocked: caught instanceof RequestError && caught.code === "HAS_ORDERS",
      });
    } finally {
      setBusyId(null);
    }
  };

  if (products.length === 0) {
    return (
      <div className="card px-6 py-16 text-center">
        <h2 className="section-title">No products yet</h2>
        <p className="mt-2 text-sm text-muted">
          Add your first jewellery piece with photos, pricing, and category.
        </p>
        <Link href="/admin/products/new" className="btn btn-primary mt-6">
          + Add First Product
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search products by name"
          aria-label="Search products"
          className="field"
        />
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label="Filter by category"
          className="field"
        >
          <option value="">All categories</option>
          {categories.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Filter by status"
          className="field"
        >
          {Object.keys(STATUS_FILTERS).map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </div>
      <p className="text-xs text-muted">
        Showing {visible.length} of {products.length}
      </p>

      {error && (
        <p role="alert" className="alert-error">
          {error}
        </p>
      )}

      {visible.length === 0 ? (
        <p className="card px-6 py-10 text-center text-sm text-muted">
          No products match these filters.
        </p>
      ) : (
        <ul className="card divide-y divide-border overflow-hidden">
          {visible.map((product) => {
            const disabled = busyId === product.id || isRefreshing;
            return (
              <li
                key={product.id}
                className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between lg:p-5"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <div className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-surface">
                    {product.images[0] && (
                      <Image
                        src={product.images[0]}
                        alt=""
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`badge ${product.isPublished ? "bg-emerald-100 text-emerald-900" : "bg-stone-200 text-stone-700"}`}
                      >
                        {product.isPublished ? "Published" : "Hidden"}
                      </span>
                      <span
                        className={`badge ${product.inStock ? "bg-amber-100 text-amber-900" : "bg-foreground text-card"}`}
                      >
                        {product.inStock ? "In stock" : "Sold out"}
                      </span>
                    </div>
                    <h2 className="mt-1 font-serif text-xl font-medium">
                      {product.name}
                    </h2>
                    <p className="text-sm font-medium">
                      {formatINR(product.price)}
                    </p>
                    <p className="text-xs text-muted">
                      {product.category} &middot; {product.images.length}{" "}
                      {product.images.length === 1 ? "image" : "images"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
                  <Link
                    href={`/admin/products/${product.id}/edit`}
                    className="btn btn-secondary"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() =>
                      toggle(product, { isPublished: !product.isPublished })
                    }
                    className="btn btn-secondary"
                  >
                    {product.isPublished ? "Hide" : "Publish"}
                  </button>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() =>
                      toggle(product, { inStock: !product.inStock })
                    }
                    className="btn btn-secondary"
                  >
                    {product.inStock ? "Sold Out" : "Restock"}
                  </button>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() =>
                      setDeleting({ product, error: null, blocked: false })
                    }
                    className="btn btn-outline-danger"
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {deleting && (
        <ConfirmDialog
          title={`Delete “${deleting.product.name}”?`}
          message="This permanently deletes the product and its photos."
          confirmLabel="Delete"
          error={deleting.error}
          busy={busyId === deleting.product.id}
          onConfirm={confirmDelete}
          onClose={() => setDeleting(null)}
          alternative={
            deleting.blocked && deleting.product.isPublished
              ? {
                  label: "Hide instead",
                  onClick: () => {
                    setDeleting(null);
                    toggle(deleting.product, { isPublished: false });
                  },
                }
              : undefined
          }
        />
      )}
    </div>
  );
}
