"use client";

import Link from "next/link";
import { type ChangeEvent, type FormEvent, useState } from "react";
import { apiRequest, errorMessage } from "@/lib/api-client";
import { compressImage } from "@/lib/compress-image";
import {
  MAX_PRODUCT_IMAGES,
  PRODUCT_CATEGORIES,
  type Product,
} from "@/lib/schemas";

const CUSTOM_CATEGORY = "__custom__";
// Vercel rejects request bodies above 4.5 MB.
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

interface Photo {
  url: string;
  /** Set for photos that haven't been uploaded yet. */
  file?: File;
}

export function AdminProductForm({ product }: { product?: Product }) {
  const initialCategory = product?.category ?? PRODUCT_CATEGORIES[0];
  const isPreset = (PRODUCT_CATEGORIES as readonly string[]).includes(
    initialCategory
  );

  const [category, setCategory] = useState(
    isPreset ? initialCategory : CUSTOM_CATEGORY
  );
  const [isPublished, setIsPublished] = useState(product?.isPublished ?? true);
  const [photos, setPhotos] = useState<Photo[]>(
    () => product?.images.map((url) => ({ url })) ?? []
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addPhotos = (event: ChangeEvent<HTMLInputElement>) => {
    const added = Array.from(event.target.files ?? [])
      .slice(0, MAX_PRODUCT_IMAGES - photos.length)
      .map((file) => ({ file, url: URL.createObjectURL(file) }));
    setPhotos([...photos, ...added]);
    event.target.value = "";
  };

  const removePhoto = (photo: Photo) => {
    if (photo.file) {
      URL.revokeObjectURL(photo.url);
    }
    setPhotos(photos.filter((item) => item !== photo));
  };

  const movePhoto = (from: number, to: number) => {
    const next = [...photos];
    next.splice(to, 0, ...next.splice(from, 1));
    setPhotos(next);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (photos.length === 0) {
      setError("Please add at least one product image.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    if (category === CUSTOM_CATEGORY) {
      formData.set("category", String(formData.get("customCategory")));
    }
    formData.set("inStock", String(formData.has("inStock")));
    formData.set("isPublished", String(isPublished));

    setIsSubmitting(true);
    try {
      let uploadCount = 0;
      let uploadBytes = 0;
      for (const photo of photos) {
        if (!photo.file) {
          formData.append("order", photo.url);
          continue;
        }
        const file = await compressImage(photo.file);
        uploadBytes += file.size;
        formData.append("images", file);
        formData.append("order", `new:${uploadCount++}`);
      }
      if (uploadBytes > MAX_UPLOAD_BYTES) {
        throw new Error(
          "These new photos are too large to upload together. Save with fewer, then add the rest by editing the product."
        );
      }

      await apiRequest(
        product ? `/api/admin/products/${product.id}` : "/api/admin/products",
        { method: product ? "PATCH" : "POST", body: formData }
      );
      // A full load discards this form's preserved state and stale lists.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/admin/products");
    } catch (caught) {
      setError(errorMessage(caught));
      setIsSubmitting(false);
    }
  };

  const photoButton =
    "h-9 flex-1 cursor-pointer text-sm hover:bg-surface disabled:cursor-default disabled:opacity-30";

  return (
    <form onSubmit={handleSubmit} className="card mx-auto max-w-3xl p-4 sm:p-8">
      <h1 className="font-serif text-3xl font-medium">
        {product ? `Edit “${product.name}”` : "Add New Product"}
      </h1>
      {product && (
        <p className="mt-1 break-all text-xs text-muted">
          Page address: /product/{product.slug}
        </p>
      )}

      <div className="mt-6 space-y-5 border-t border-border pt-6">
        <div>
          <label htmlFor="name" className="label">
            Product Name *
          </label>
          <input
            id="name"
            name="name"
            required
            minLength={2}
            maxLength={120}
            defaultValue={product?.name}
            placeholder="e.g. Noor Kundan Choker"
            className="field"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="price" className="label">
              Price (INR ₹) *
            </label>
            <input
              id="price"
              name="price"
              type="number"
              inputMode="decimal"
              required
              min={isPublished ? 1 : 0}
              step="0.01"
              defaultValue={product?.price}
              placeholder="e.g. 1650"
              className="field"
            />
          </div>
          <div>
            <label htmlFor="category" className="label">
              Category *
            </label>
            <select
              id="category"
              name="category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="field"
            >
              {PRODUCT_CATEGORIES.map((option) => (
                <option key={option}>{option}</option>
              ))}
              <option value={CUSTOM_CATEGORY}>Custom category...</option>
            </select>
          </div>
        </div>

        {category === CUSTOM_CATEGORY && (
          <div>
            <label htmlFor="customCategory" className="label">
              Custom Category Name *
            </label>
            <input
              id="customCategory"
              name="customCategory"
              required
              minLength={2}
              maxLength={60}
              defaultValue={isPreset ? "" : initialCategory}
              placeholder="e.g. Anklets"
              className="field"
            />
          </div>
        )}

        <div>
          <label htmlFor="description" className="label">
            Description *
          </label>
          <textarea
            id="description"
            name="description"
            rows={5}
            required
            minLength={5}
            maxLength={2500}
            defaultValue={product?.description}
            placeholder="Describe finish, stones, sizing, weight, and care notes..."
            className="field"
          />
        </div>

        <div className="grid gap-1 rounded-2xl border border-border bg-surface/60 px-4 py-2 text-sm sm:grid-cols-2">
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              name="inStock"
              defaultChecked={product?.inStock ?? true}
              className="h-5 w-5 accent-accent"
            />
            In stock
          </label>
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(event) => setIsPublished(event.target.checked)}
              className="h-5 w-5 accent-accent"
            />
            Published (visible in shop)
          </label>
        </div>

        <fieldset>
          <legend className="label">
            Photos * ({photos.length}/{MAX_PRODUCT_IMAGES})
          </legend>
          <p className="mb-3 text-xs text-muted">
            The first photo is the cover. Use the arrows or “Make cover” to
            reorder.
          </p>

          {photos.length > 0 && (
            <ul className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {photos.map((photo, index) => (
                <li
                  key={photo.url}
                  className="overflow-hidden rounded-xl border border-border bg-background"
                >
                  <div className="relative aspect-[4/5] bg-surface">
                    {/* eslint-disable-next-line @next/next/no-img-element -- local previews can't be optimised */}
                    <img
                      src={photo.url}
                      alt={`Photo ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                    {index === 0 && (
                      <span className="badge absolute left-2 top-2 bg-accent text-card">
                        Cover
                      </span>
                    )}
                  </div>
                  <div className="flex divide-x divide-border border-t border-border">
                    <button
                      type="button"
                      onClick={() => movePhoto(index, index - 1)}
                      disabled={index === 0}
                      aria-label={`Move photo ${index + 1} earlier`}
                      className={photoButton}
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={() => movePhoto(index, index + 1)}
                      disabled={index === photos.length - 1}
                      aria-label={`Move photo ${index + 1} later`}
                      className={photoButton}
                    >
                      →
                    </button>
                    <button
                      type="button"
                      onClick={() => removePhoto(photo)}
                      aria-label={`Remove photo ${index + 1}`}
                      className={`${photoButton} text-red-700`}
                    >
                      ✕
                    </button>
                  </div>
                  {index > 0 && (
                    <button
                      type="button"
                      onClick={() => movePhoto(index, 0)}
                      className="h-9 w-full cursor-pointer border-t border-border text-xs hover:bg-surface"
                    >
                      Make cover
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}

          <input
            type="file"
            accept="image/*"
            multiple
            onChange={addPhotos}
            disabled={photos.length >= MAX_PRODUCT_IMAGES}
            aria-label="Add photos"
            className="field border-dashed text-muted file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-foreground file:px-4 file:py-2 file:text-xs file:font-medium file:uppercase file:text-card"
          />
        </fieldset>
      </div>

      {error && (
        <p role="alert" className="alert-error mt-5">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:justify-end">
        <Link href="/admin/products" className="btn btn-secondary">
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn btn-primary"
        >
          {isSubmitting
            ? "Saving..."
            : product
              ? "Update Product"
              : "Save Product"}
        </button>
      </div>
    </form>
  );
}
