"use client";

import Link from "next/link";
import { CartLine } from "@/components/cart-line";
import { useCart } from "@/components/cart-provider";
import { Dialog } from "@/components/dialog";
import { formatINR } from "@/lib/format";

export function CartDrawer() {
  const { items, subtotal, itemCount, isDrawerOpen, closeDrawer } = useCart();

  if (!isDrawerOpen) {
    return null;
  }

  return (
    <Dialog
      label="Shopping bag"
      onClose={closeDrawer}
      className="my-0 ml-auto mr-0 h-dvh max-h-none w-full max-w-md sm:border-l"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="font-serif text-2xl font-medium">Your Bag</h2>
            <p className="text-xs text-muted">
              {itemCount === 0
                ? "No pieces selected yet"
                : `${itemCount} ${itemCount === 1 ? "piece" : "pieces"} selected`}
            </p>
          </div>
          <button type="button" onClick={closeDrawer} className="chip">
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <p className="font-serif text-2xl">Your bag is empty</p>
              <p className="mt-2 max-w-xs text-sm text-muted">
                Explore the collection and add your favourites to order on
                WhatsApp.
              </p>
              <Link
                href="/shop"
                onClick={closeDrawer}
                className="btn btn-primary mt-6"
              >
                Browse Collection
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {items.map((item) => (
                <CartLine
                  key={item.productId}
                  item={item}
                  onNavigate={closeDrawer}
                />
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border bg-background px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">Subtotal</span>
              <span className="font-serif text-xl font-semibold">
                {formatINR(subtotal)}
              </span>
            </div>
            <Link
              href="/cart"
              onClick={closeDrawer}
              className="btn btn-primary mt-3 w-full"
            >
              Checkout on WhatsApp
            </Link>
          </div>
        )}
      </div>
    </Dialog>
  );
}
