"use client";

import Image from "next/image";
import { useState } from "react";

interface ProductGalleryProps {
  images: string[];
  productName: string;
  inStock: boolean;
}

export function ProductGallery({
  images,
  productName,
  inStock,
}: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentImage = images[activeIndex] ?? images[0];

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-border bg-surface">
        {currentImage ? (
          <Image
            src={currentImage}
            alt={`${productName} — view ${activeIndex + 1}`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className={`object-cover ${!inStock ? "opacity-80" : ""}`}
          />
        ) : null}

        {!inStock && (
          <span className="absolute left-4 top-4 rounded-full bg-foreground/90 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-card">
            Sold out
          </span>
        )}
      </div>

      {images.length > 1 && (
        <div
          className="grid grid-cols-5 gap-2.5 sm:gap-3"
          role="list"
          aria-label="Product image thumbnails"
        >
          {images.map((image, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`View image ${index + 1} of ${productName}`}
                aria-current={isActive ? "true" : undefined}
                className={`relative aspect-[4/5] overflow-hidden rounded-xl border transition ${
                  isActive
                    ? "border-accent ring-2 ring-accent/35"
                    : "border-border opacity-75 hover:opacity-100"
                }`}
              >
                <Image
                  src={image}
                  alt={`${productName} thumbnail ${index + 1}`}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
