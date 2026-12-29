"use client";

import { useState } from "react";
import { useCart } from "@/components/cart-provider";
import { QuantityStepper } from "@/components/quantity-stepper";
import type { Product } from "@/lib/schemas";

export function AddToCartButton({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);

  if (!product.inStock) {
    return (
      <div className="space-y-3">
        <button type="button" disabled className="btn btn-secondary w-full">
          Sold out
        </button>
        <p className="text-xs text-muted">
          This piece is currently out of stock and unavailable to order.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <QuantityStepper
        quantity={quantity}
        onChange={setQuantity}
        itemName={product.name}
        min={1}
      />
      <button
        type="button"
        onClick={() => addItem(product, quantity)}
        className="btn btn-primary min-w-48 flex-1"
      >
        Add to Bag
      </button>
    </div>
  );
}
