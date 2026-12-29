"use client";

import Image from "next/image";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import { useCart } from "@/components/cart-provider";
import {
  buildWhatsAppOrderMessage,
  checkoutFormSchema,
  formatINR,
  type WhatsAppOrderLineItem,
} from "@/lib/schemas";
import { SITE_CONFIG } from "@/lib/site";

interface FieldErrors {
  name?: string;
  phone?: string;
  address?: string;
  notes?: string;
}

interface PlacedOrderSummary {
  orderRef: string;
  whatsappUrl: string;
  total: number;
}

interface OrderApiResponse {
  orderNumber?: string;
  total?: number;
  items?: WhatsAppOrderLineItem[];
  error?: string;
}

export function CartCheckoutView() {
  const { items, isHydrated, subtotal, updateQuantity, removeItem, clearCart } =
    useCart();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<PlacedOrderSummary | null>(
    null
  );

  if (!isHydrated) {
    return (
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="h-28 animate-pulse rounded-2xl bg-surface" />
          <div className="h-28 animate-pulse rounded-2xl bg-surface" />
        </div>
        <div className="h-96 animate-pulse rounded-2xl bg-surface lg:col-span-5" />
      </div>
    );
  }

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card px-6 py-12 text-center shadow-sm sm:px-10">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent-hover">
          Order Saved &amp; Ready
        </p>
        <h2 className="mt-3 font-serif text-3xl font-medium text-foreground sm:text-4xl">
          Thank you for your order
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Your order has been recorded and your bag has been cleared. Send the
          pre-filled message on WhatsApp to confirm payment and dispatch.
        </p>

        <div className="mt-6 rounded-2xl border border-border bg-surface/70 px-5 py-4 text-sm">
          <p className="text-xs uppercase tracking-[0.18em] text-muted">
            Order Reference
          </p>
          <p className="mt-1 font-mono text-lg font-semibold text-foreground">
            {placedOrder.orderRef}
          </p>
          <p className="mt-2 text-xs text-muted">
            Verified Order Total: {formatINR(placedOrder.total)}
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <a
            href={placedOrder.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-full bg-foreground px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-card transition hover:bg-accent"
          >
            Open WhatsApp Message
          </a>
          <Link
            href="/shop"
            className="inline-flex items-center justify-center rounded-full border border-border px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-foreground transition hover:border-foreground"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-border bg-card px-6 py-16 text-center">
        <h2 className="font-serif text-3xl font-medium text-foreground">
          Your shopping bag is empty
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
          Discover Zinnorraa&apos;s handcrafted necklaces, earrings, rings, and
          cuffs to begin your WhatsApp order.
        </p>
        <Link
          href="/shop"
          className="mt-7 inline-flex rounded-full bg-foreground px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-card transition hover:bg-accent"
        >
          Explore Collection
        </Link>
      </div>
    );
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const parsed = checkoutFormSchema.safeParse({
      name,
      phone,
      address,
      notes,
      website,
    });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FieldErrors | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      setFormError("Please check the highlighted delivery details.");
      return;
    }

    setErrors({});

    const whatsappDigits = SITE_CONFIG.whatsappNumber;
    if (!whatsappDigits) {
      setFormError(
        "WhatsApp ordering number is not configured yet. Please set NEXT_PUBLIC_WHATSAPP_NUMBER in .env.local."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: parsed.data,
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        }),
      });

      const data = (await response.json()) as OrderApiResponse;

      if (
        !response.ok ||
        !data.orderNumber ||
        typeof data.total !== "number" ||
        !Array.isArray(data.items)
      ) {
        throw new Error(
          data.error ||
            "Could not save your order. Please review your bag and try again."
        );
      }

      const message = buildWhatsAppOrderMessage({
        orderRef: data.orderNumber,
        items: data.items,
        total: data.total,
        customer: parsed.data,
      });

      const whatsappUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        message
      )}`;

      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      clearCart();
      setPlacedOrder({
        orderRef: data.orderNumber,
        whatsappUrl,
        total: data.total,
      });
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to place your order right now. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
      {/* Cart Items */}
      <div className="lg:col-span-7">
        <div className="rounded-3xl border border-border bg-card p-5 sm:p-7">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <h2 className="font-serif text-2xl font-medium text-foreground">
              Selected Pieces
            </h2>
            <button
              type="button"
              onClick={clearCart}
              className="text-xs uppercase tracking-[0.15em] text-muted underline-offset-4 hover:text-foreground hover:underline"
            >
              Clear bag
            </button>
          </div>

          <ul className="divide-y divide-border">
            {items.map((item) => (
              <li key={item.productId} className="flex gap-4 py-5">
                <Link
                  href={`/product/${item.slug}`}
                  className="relative h-28 w-22 shrink-0 overflow-hidden rounded-xl border border-border bg-surface"
                >
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  ) : null}
                </Link>

                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.16em] text-muted">
                          {item.category}
                        </p>
                        <Link
                          href={`/product/${item.slug}`}
                          className="font-serif text-xl text-foreground hover:text-accent-hover"
                        >
                          {item.name}
                        </Link>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="text-xs text-muted underline-offset-4 hover:text-foreground hover:underline"
                        aria-label={`Remove ${item.name}`}
                      >
                        Remove
                      </button>
                    </div>
                    <p className="mt-1 text-sm text-muted">
                      {formatINR(item.price)} each
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-border bg-background">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity - 1)
                        }
                        className="px-3.5 py-1.5 text-sm text-foreground hover:text-accent"
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        −
                      </button>
                      <span className="min-w-7 text-center text-xs font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity + 1)
                        }
                        className="px-3.5 py-1.5 text-sm text-foreground hover:text-accent"
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        +
                      </button>
                    </div>

                    <p className="text-base font-medium text-foreground">
                      {formatINR(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center justify-between border-t border-border pt-5">
            <span className="text-sm font-medium text-muted">Order Total</span>
            <span className="font-serif text-2xl font-semibold text-foreground">
              {formatINR(subtotal)}
            </span>
          </div>
        </div>
      </div>

      {/* Checkout Form */}
      <div className="lg:col-span-5">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="relative rounded-3xl border border-border bg-card p-6 sm:p-7"
        >
          {/* Honeypot field to deter automated spam submissions */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
          >
            <label htmlFor="checkout-website">Website</label>
            <input
              id="checkout-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent-hover">
            Express Checkout
          </p>
          <h2 className="mt-1.5 font-serif text-2xl font-medium text-foreground">
            Delivery Details
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            Fill in your shipping details below. We save your order reference
            first and then open WhatsApp with your pre-filled summary.
          </p>

          {formError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800"
            >
              {formError}
            </div>
          )}

          <div className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="checkout-name"
                className="block text-xs font-semibold uppercase tracking-[0.14em] text-foreground"
              >
                Full Name *
              </label>
              <input
                id="checkout-name"
                name="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ananya Sharma"
                aria-invalid={Boolean(errors.name)}
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted/60 focus:border-accent focus:outline-none"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-700">{errors.name}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-phone"
                className="block text-xs font-semibold uppercase tracking-[0.14em] text-foreground"
              >
                Phone / WhatsApp Number *
              </label>
              <input
                id="checkout-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +91 98765 43210"
                aria-invalid={Boolean(errors.phone)}
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted/60 focus:border-accent focus:outline-none"
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-red-700">{errors.phone}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-address"
                className="block text-xs font-semibold uppercase tracking-[0.14em] text-foreground"
              >
                Delivery Address *
              </label>
              <textarea
                id="checkout-address"
                name="address"
                rows={3}
                autoComplete="street-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House/Flat No., Street, Landmark, City, State & PIN Code"
                aria-invalid={Boolean(errors.address)}
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted/60 focus:border-accent focus:outline-none"
              />
              {errors.address && (
                <p className="mt-1 text-xs text-red-700">{errors.address}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-notes"
                className="block text-xs font-semibold uppercase tracking-[0.14em] text-foreground"
              >
                Order Notes (Optional)
              </label>
              <textarea
                id="checkout-notes"
                name="notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Gift note, preferred delivery timing, or sizing note"
                aria-invalid={Boolean(errors.notes)}
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted/60 focus:border-accent focus:outline-none"
              />
              {errors.notes && (
                <p className="mt-1 text-xs text-red-700">{errors.notes}</p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-6 flex w-full items-center justify-center rounded-full bg-foreground px-6 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-card transition hover:bg-accent disabled:opacity-60"
          >
            {isSubmitting
              ? "Saving Order..."
              : "Place order on WhatsApp"}
          </button>

          <p className="mt-3 text-center text-[11px] text-muted">
            No online payment required now. Confirmation &amp; payment details
            are shared directly on WhatsApp.
          </p>
        </form>
      </div>
    </div>
  );
}
