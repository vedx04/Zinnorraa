"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "@/components/cart-provider";
import { formatINR } from "@/lib/schemas";

export function CartDrawer() {
  const {
    items,
    subtotal,
    itemCount,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (!isDrawerOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeDrawer();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <button
        type="button"
        onClick={closeDrawer}
        aria-label="Close shopping bag"
        className="fixed inset-0 bg-[#1f1a16]/40 backdrop-blur-[2px] transition-opacity"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-card text-foreground shadow-2xl border-l border-border">
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <div>
            <h2 className="font-serif text-2xl font-medium tracking-tight">
              Your Bag
            </h2>
            <p className="text-xs text-muted">
              {itemCount === 0
                ? "No pieces selected yet"
                : `${itemCount} ${itemCount === 1 ? "piece" : "pieces"} selected`}
            </p>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="rounded-full border border-border px-3 py-1.5 text-xs uppercase tracking-wider text-muted transition hover:border-foreground hover:text-foreground"
          >
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <p className="font-serif text-2xl text-foreground">
                Your bag is empty
              </p>
              <p className="mt-2 max-w-xs text-sm text-muted">
                Explore Zinnorraa&apos;s handcrafted pieces and add your
                favourites to order seamlessly on WhatsApp.
              </p>
              <Link
                href="/shop"
                onClick={closeDrawer}
                className="mt-6 inline-flex items-center justify-center rounded-full bg-foreground px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-background transition hover:bg-accent"
              >
                Browse Collection
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {items.map((item) => (
                <li key={item.productId} className="flex gap-4 py-4">
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={closeDrawer}
                    className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-surface border border-border"
                  >
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : null}
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={closeDrawer}
                          className="font-serif text-lg leading-snug text-foreground hover:text-accent"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          className="text-xs text-muted underline-offset-4 hover:text-foreground hover:underline"
                          aria-label={`Remove ${item.name}`}
                        >
                          Remove
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-muted">
                        {formatINR(item.price)}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-border bg-background">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity - 1)
                          }
                          className="px-3 py-1 text-sm text-foreground hover:text-accent"
                          aria-label={`Decrease quantity of ${item.name}`}
                        >
                          −
                        </button>
                        <span className="min-w-6 text-center text-xs font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity + 1)
                          }
                          className="px-3 py-1 text-sm text-foreground hover:text-accent"
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          +
                        </button>
                      </div>

                      <span className="text-sm font-medium text-foreground">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border bg-background px-6 py-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">Subtotal</span>
              <span className="font-serif text-xl font-semibold text-foreground">
                {formatINR(subtotal)}
              </span>
            </div>
            <p className="mt-1 text-xs text-muted">
              Complete your delivery details on the next step to confirm via
              WhatsApp.
            </p>
            <div className="mt-4 flex flex-col gap-2.5">
              <Link
                href="/cart"
                onClick={closeDrawer}
                className="flex w-full items-center justify-center rounded-full bg-foreground px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-background transition hover:bg-accent"
              >
                Checkout on WhatsApp
              </Link>
              <button
                type="button"
                onClick={closeDrawer}
                className="w-full rounded-full border border-border px-6 py-2.5 text-xs uppercase tracking-[0.16em] text-muted transition hover:border-foreground hover:text-foreground"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
