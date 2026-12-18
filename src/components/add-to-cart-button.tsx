"use client";

import { useState } from "react";
import { useCart } from "@/components/cart-provider";
import type { Product } from "@/lib/schemas";

interface AddToCartButtonProps {
  product: Product;
}

export function AddToCartButton({ product }: AddToCartButtonProps) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  if (!product.inStock) {
    return (
      <div className="space-y-3">
        <button
          type="button"
          disabled
          aria-disabled="true"
          className="w-full cursor-not-allowed rounded-full border border-border bg-surface px-6 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-muted"
        >
          Sold out
        </button>
        <p className="text-xs text-muted">
          This piece is currently out of stock and unavailable to order.
        </p>
      </div>
    );
  }

  const handleAdd = () => {
    addItem(product, quantity);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
            Qty
          </span>
          <div className="inline-flex items-center rounded-full border border-border bg-card">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="px-3.5 py-2 text-base text-foreground transition hover:text-accent"
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span
              className="min-w-8 text-center text-sm font-medium"
              aria-live="polite"
            >
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(10, q + 1))}
              className="px-3.5 py-2 text-base text-foreground transition hover:text-accent"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="flex-1 min-w-[200px] rounded-full bg-foreground px-8 py-4 text-xs font-medium uppercase tracking-[0.2em] text-card transition hover:bg-accent"
        >
          {justAdded ? "Added to Bag" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}
