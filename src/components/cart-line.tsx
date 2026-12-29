"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import { QuantityStepper } from "@/components/quantity-stepper";
import { formatINR } from "@/lib/format";
import type { CartItem } from "@/lib/schemas";

export function CartLine({
  item,
  onNavigate,
}: {
  item: CartItem;
  onNavigate?: () => void;
}) {
  const { updateQuantity, removeItem } = useCart();
  const href = `/product/${item.slug}`;

  return (
    <li className="flex gap-3 py-4 sm:gap-4">
      <Link
        href={href}
        onClick={onNavigate}
        className="relative aspect-[4/5] w-20 shrink-0 self-start overflow-hidden rounded-xl border border-border bg-surface"
      >
        {item.image && (
          <Image
            src={item.image}
            alt={item.name}
            fill
            sizes="80px"
            className="object-cover"
          />
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              href={href}
              onClick={onNavigate}
              className="font-serif text-lg leading-snug hover:text-accent-hover"
            >
              {item.name}
            </Link>
            <p className="text-xs text-muted">{formatINR(item.price)} each</p>
          </div>
          <button
            type="button"
            onClick={() => removeItem(item.productId)}
            className="-mr-2 -mt-1 cursor-pointer px-2 py-1.5 text-xs text-muted underline-offset-4 hover:text-foreground hover:underline"
            aria-label={`Remove ${item.name}`}
          >
            Remove
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <QuantityStepper
            quantity={item.quantity}
            onChange={(quantity) => updateQuantity(item.productId, quantity)}
            itemName={item.name}
          />
          <p className="text-sm font-medium">
            {formatINR(item.price * item.quantity)}
          </p>
        </div>
      </div>
    </li>
  );
}
