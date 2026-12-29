"use client";

import { MAX_ITEM_QTY } from "@/lib/schemas";

interface QuantityStepperProps {
  quantity: number;
  onChange: (quantity: number) => void;
  itemName: string;
  min?: number;
}

export function QuantityStepper({
  quantity,
  onChange,
  itemName,
  min = 0,
}: QuantityStepperProps) {
  const buttonClass =
    "h-10 w-10 cursor-pointer text-lg hover:text-accent disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="inline-flex items-center rounded-full border border-border bg-background">
      <button
        type="button"
        onClick={() => onChange(quantity - 1)}
        disabled={quantity <= min}
        className={buttonClass}
        aria-label={`Decrease quantity of ${itemName}`}
      >
        −
      </button>
      <span
        className="min-w-6 text-center text-sm font-medium"
        aria-live="polite"
      >
        {quantity}
      </span>
      <button
        type="button"
        onClick={() => onChange(quantity + 1)}
        disabled={quantity >= MAX_ITEM_QTY}
        className={buttonClass}
        aria-label={`Increase quantity of ${itemName}`}
      >
        +
      </button>
    </div>
  );
}
