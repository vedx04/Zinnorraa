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
    <div className="mx-auto flex w-full max-w-lg flex-col gap-3 lg:max-w-none">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-border bg-surface">
        {currentImage && (
          <Image
            src={currentImage}
            alt={productName}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(max-width: 1024px) min(100vw, 512px), 550px"
            className={`object-cover ${inStock ? "" : "opacity-80"}`}
          />
        )}
        {!inStock && (
          <span className="badge absolute left-3 top-3 bg-foreground/90 text-card">
            Sold out
          </span>
        )}
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-2 sm:gap-3">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`View image ${index + 1} of ${productName}`}
              aria-current={image === currentImage}
              className={`relative aspect-[4/5] cursor-pointer overflow-hidden rounded-xl border transition ${
                image === currentImage
                  ? "border-accent ring-2 ring-accent/35"
                  : "border-border opacity-75 hover:opacity-100"
              }`}
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="110px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
