"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { PRODUCT_CATEGORIES, type Product } from "@/lib/schemas";

interface AdminProductFormProps {
  mode: "create" | "edit";
  initialProduct?: Product;
}

const CUSTOM_CATEGORY_OPTION = "__custom__";

export function AdminProductForm({
  mode,
  initialProduct,
}: AdminProductFormProps) {
  const router = useRouter();

  const initialCategoryIsPreset = initialProduct
    ? PRODUCT_CATEGORIES.includes(
        initialProduct.category as (typeof PRODUCT_CATEGORIES)[number]
      )
    : true;

  const [name, setName] = useState(initialProduct?.name ?? "");
  const [description, setDescription] = useState(
    initialProduct?.description ?? ""
  );
  const [price, setPrice] = useState(
    initialProduct ? String(initialProduct.price) : ""
  );
  const [selectedCategory, setSelectedCategory] = useState(
    initialProduct
      ? initialCategoryIsPreset
        ? initialProduct.category
        : CUSTOM_CATEGORY_OPTION
      : PRODUCT_CATEGORIES[0]
  );
  const [customCategory, setCustomCategory] = useState(
    initialProduct && !initialCategoryIsPreset ? initialProduct.category : ""
  );
  const [inStock, setInStock] = useState(initialProduct?.inStock ?? true);
  const [isPublished, setIsPublished] = useState(
    initialProduct?.isPublished ?? true
  );

  const [keptExistingImages, setKeptExistingImages] = useState<string[]>(
    initialProduct?.images ?? []
  );
  const [queuedFiles, setQueuedFiles] = useState<
    Array<{ file: File; previewUrl: string }>
  >([]);
  const previewUrlsRef = useRef<string[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const urls = previewUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) {
      return;
    }
    setQueuedFiles((prev) => {
      const remainingSlots = Math.max(0, 10 - prev.length);
      const additions = files.slice(0, remainingSlots).map((file) => {
        const previewUrl = URL.createObjectURL(file);
        previewUrlsRef.current.push(previewUrl);
        return { file, previewUrl };
      });
      return [...prev, ...additions];
    });
    event.target.value = "";
  };

  const removeNewFile = (index: number) => {
    setQueuedFiles((prev) => {
      const target = prev[index];
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((_, i) => i !== index);
    });
  };

  const removeExistingImage = (imagePath: string) => {
    setKeptExistingImages((prev) => prev.filter((img) => img !== imagePath));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const finalCategory =
      selectedCategory === CUSTOM_CATEGORY_OPTION
        ? customCategory.trim()
        : selectedCategory;

    if (keptExistingImages.length + queuedFiles.length === 0) {
      setErrorMessage("Please upload at least one product image.");
      return;
    }

    const formData = new FormData();
    formData.append("name", name.trim());
    formData.append("description", description.trim());
    formData.append("price", price.trim());
    formData.append("category", finalCategory);
    formData.append("inStock", String(inStock));
    formData.append("isPublished", String(isPublished));

    for (const imgPath of keptExistingImages) {
      formData.append("existingImages", imgPath);
    }
    for (const item of queuedFiles) {
      formData.append("images", item.file);
    }

    setIsSubmitting(true);
    try {
      const endpoint =
        mode === "create"
          ? "/api/admin/products"
          : `/api/admin/products/${initialProduct?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const response = await fetch(endpoint, {
        method,
        body: formData,
      });

      const data = (await response.json()) as {
        product?: Product;
        error?: string;
      };

      if (!response.ok || !data.product) {
        throw new Error(data.error || "Unable to save product");
      }

      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to save product"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-3xl rounded-3xl border border-border bg-card p-6 sm:p-8"
    >
      <div className="border-b border-border pb-5">
        <h1 className="font-serif text-3xl font-medium text-foreground">
          {mode === "create" ? "Add New Product" : `Edit "${initialProduct?.name}"`}
        </h1>
        <p className="mt-1 text-xs text-muted">
          Uploaded images are automatically resized to max 1600px wide and
          converted to WebP under{" "}
          <code>public/products/&lt;slug&gt;/</code>.
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mt-5 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800"
        >
          {errorMessage}
        </div>
      )}

      <div className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="product-name"
            className="block text-xs font-semibold uppercase tracking-[0.15em] text-foreground"
          >
            Product Name *
          </label>
          <input
            id="product-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Noor Kundan Choker"
            className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:border-accent focus:outline-none"
          />
          {mode === "edit" && initialProduct && (
            <p className="mt-1 text-xs text-muted">
              URL slug: <code>/product/{initialProduct.slug}</code>
            </p>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="product-price"
              className="block text-xs font-semibold uppercase tracking-[0.15em] text-foreground"
            >
              Price (INR ₹) *
            </label>
            <input
              id="product-price"
              type="number"
              min="1"
              step="1"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g. 1650"
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="product-category"
              className="block text-xs font-semibold uppercase tracking-[0.15em] text-foreground"
            >
              Category *
            </label>
            <select
              id="product-category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:border-accent focus:outline-none"
            >
              {PRODUCT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
              <option value={CUSTOM_CATEGORY_OPTION}>Custom category...</option>
            </select>
          </div>
        </div>

        {selectedCategory === CUSTOM_CATEGORY_OPTION && (
          <div>
            <label
              htmlFor="product-custom-category"
              className="block text-xs font-semibold uppercase tracking-[0.15em] text-foreground"
            >
              Custom Category Name *
            </label>
            <input
              id="product-custom-category"
              type="text"
              required
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              placeholder="e.g. Anklets"
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:border-accent focus:outline-none"
            />
          </div>
        )}

        <div>
          <label
            htmlFor="product-description"
            className="block text-xs font-semibold uppercase tracking-[0.15em] text-foreground"
          >
            Description *
          </label>
          <textarea
            id="product-description"
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe finish, stones, sizing, weight, and care notes..."
            className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:border-accent focus:outline-none"
          />
        </div>

        <div className="grid gap-4 rounded-2xl border border-border bg-surface/60 p-4 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center gap-3 text-sm text-foreground">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => setInStock(e.target.checked)}
              className="h-4 w-4 accent-[#b48a3e]"
            />
            <span>In stock (customers can add to bag)</span>
          </label>

          <label className="flex cursor-pointer items-center gap-3 text-sm text-foreground">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 accent-[#b48a3e]"
            />
            <span>Published (visible in /shop)</span>
          </label>
        </div>

        <div>
          <label
            htmlFor="product-images"
            className="block text-xs font-semibold uppercase tracking-[0.15em] text-foreground"
          >
            Product Images {mode === "create" ? "*" : "(Add more)"}
          </label>
          <input
            id="product-images"
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileChange}
            className="mt-2 block w-full cursor-pointer rounded-xl border border-dashed border-border bg-background px-4 py-4 text-xs text-muted file:mr-4 file:cursor-pointer file:rounded-full file:border-0 file:bg-foreground file:px-4 file:py-2 file:text-xs file:font-medium file:uppercase file:tracking-wider file:text-card hover:border-accent"
          />

          {keptExistingImages.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-medium text-muted">
                Saved images ({keptExistingImages.length})
              </p>
              <div className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-5">
                {keptExistingImages.map((imgPath) => (
                  <div
                    key={imgPath}
                    className="group relative aspect-[4/5] overflow-hidden rounded-xl border border-border bg-surface"
                  >
                    <Image
                      src={imgPath}
                      alt="Saved product photo"
                      fill
                      sizes="140px"
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(imgPath)}
                      aria-label="Remove saved image"
                      className="absolute right-1.5 top-1.5 rounded-full bg-foreground/85 px-2 py-0.5 text-[10px] font-medium text-card hover:bg-red-700"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {queuedFiles.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-medium text-muted">
                New images queued for WebP conversion ({queuedFiles.length})
              </p>
              <div className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-5">
                {queuedFiles.map((item, index) => (
                  <div
                    key={item.previewUrl}
                    className="relative aspect-[4/5] overflow-hidden rounded-xl border border-accent/50 bg-surface"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.previewUrl}
                      alt={`New upload ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeNewFile(index)}
                      aria-label="Remove queued image"
                      className="absolute right-1.5 top-1.5 rounded-full bg-foreground/85 px-2 py-0.5 text-[10px] font-medium text-card hover:bg-red-700"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-border pt-6">
        <Link
          href="/admin/products"
          className="rounded-full border border-border px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-foreground transition hover:border-foreground"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-full bg-foreground px-8 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-card transition hover:bg-accent disabled:opacity-60"
        >
          {isSubmitting
            ? "Saving & Processing..."
            : mode === "create"
              ? "Save Product"
              : "Update Product"}
        </button>
      </div>
    </form>
  );
}
