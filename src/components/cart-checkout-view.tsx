"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { CartLine } from "@/components/cart-line";
import { useCart } from "@/components/cart-provider";
import { apiRequest, errorMessage } from "@/lib/api-client";
import {
  buildWhatsAppOrderMessage,
  formatINR,
  whatsappUrl,
} from "@/lib/format";
import {
  type CheckoutForm,
  checkoutFormSchema,
  type OrderLineItem,
} from "@/lib/schemas";
import { SITE_CONFIG } from "@/lib/site";

interface PlacedOrder {
  orderNumber: string;
  total: number;
  whatsappUrl: string;
}

const FIELDS: Array<{
  name: "name" | "phone" | "address" | "notes";
  label: string;
  placeholder: string;
  autoComplete?: string;
  type?: string;
  rows?: number;
}> = [
  {
    name: "name",
    label: "Full Name *",
    placeholder: "e.g. Ananya Sharma",
    autoComplete: "name",
  },
  {
    name: "phone",
    label: "Phone / WhatsApp Number *",
    placeholder: "e.g. +91 98765 43210",
    autoComplete: "tel",
    type: "tel",
  },
  {
    name: "address",
    label: "Delivery Address *",
    placeholder: "House/Flat No., Street, Landmark, City, State & PIN Code",
    autoComplete: "street-address",
    rows: 3,
  },
  {
    name: "notes",
    label: "Order Notes (Optional)",
    placeholder: "Gift note, delivery timing, or sizing note",
    rows: 2,
  },
];

export function CartCheckoutView() {
  const { items, isHydrated, subtotal, clearCart } = useCart();
  const [errors, setErrors] = useState<
    Partial<Record<keyof CheckoutForm, string>>
  >({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);

  // A new bag supersedes the previous order's confirmation screen.
  if (placedOrder && items.length > 0) {
    setPlacedOrder(null);
  }

  if (!isHydrated) {
    return (
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="skeleton h-64 lg:col-span-7" />
        <div className="skeleton h-96 lg:col-span-5" />
      </div>
    );
  }

  if (placedOrder && items.length === 0) {
    return (
      <div className="card mx-auto max-w-xl px-5 py-10 text-center sm:px-10">
        <p className="eyebrow">Order Saved &amp; Ready</p>
        <h2 className="section-title mt-3">Thank you for your order</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Send the pre-filled message on WhatsApp to confirm payment and
          dispatch.
        </p>
        <div className="mt-6 rounded-2xl border border-border bg-surface/70 p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-muted">
            Order Reference
          </p>
          <p className="mt-1 break-all font-mono text-lg font-semibold">
            {placedOrder.orderNumber}
          </p>
          <p className="mt-1 text-xs text-muted">
            Order total: {formatINR(placedOrder.total)}
          </p>
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <a
            href={placedOrder.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            Open WhatsApp Message
          </a>
          <Link href="/shop" className="btn btn-secondary">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="card px-6 py-16 text-center">
        <h2 className="section-title">Your shopping bag is empty</h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted">
          Add a few pieces to begin your WhatsApp order.
        </p>
        <Link href="/shop" className="btn btn-primary mt-7">
          Explore Collection
        </Link>
      </div>
    );
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const parsed = checkoutFormSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget))
    );
    if (!parsed.success) {
      const nextErrors: typeof errors = {};
      for (const issue of parsed.error.issues) {
        nextErrors[issue.path[0] as keyof CheckoutForm] ??= issue.message;
      }
      setErrors(nextErrors);
      setFormError("Please check the highlighted delivery details.");
      return;
    }
    setErrors({});

    if (!SITE_CONFIG.whatsappNumber) {
      setFormError(
        "WhatsApp ordering is unavailable right now. Please contact us on Instagram."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const order = await apiRequest<{
        orderNumber: string;
        total: number;
        items: OrderLineItem[];
      }>("/api/orders", {
        method: "POST",
        json: {
          customer: parsed.data,
          items: items.map(({ productId, quantity }) => ({
            productId,
            quantity,
          })),
        },
      });

      const url = whatsappUrl(
        SITE_CONFIG.whatsappNumber,
        buildWhatsAppOrderMessage({
          orderRef: order.orderNumber,
          items: order.items,
          total: order.total,
          customer: parsed.data,
        })
      );
      window.open(url, "_blank", "noopener,noreferrer");
      clearCart();
      setPlacedOrder({
        orderNumber: order.orderNumber,
        total: order.total,
        whatsappUrl: url,
      });
    } catch (error) {
      setFormError(errorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-10">
      <div className="card px-4 py-5 sm:p-7 lg:col-span-7">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 className="font-serif text-2xl font-medium">Selected Pieces</h2>
          <button
            type="button"
            onClick={clearCart}
            className="cursor-pointer py-2 text-xs uppercase tracking-[0.14em] text-muted underline-offset-4 hover:text-foreground hover:underline"
          >
            Clear bag
          </button>
        </div>
        <ul className="divide-y divide-border">
          {items.map((item) => (
            <CartLine key={item.productId} item={item} />
          ))}
        </ul>
        <div className="flex items-center justify-between border-t border-border pt-4">
          <span className="text-sm font-medium text-muted">Order Total</span>
          <span className="font-serif text-2xl font-semibold">
            {formatINR(subtotal)}
          </span>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="card relative p-5 sm:p-7 lg:col-span-5"
      >
        {/* Honeypot field to deter automated spam submissions */}
        <div aria-hidden="true" className="hidden">
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <h2 className="font-serif text-2xl font-medium">Delivery Details</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          We save your order first, then open WhatsApp with your summary.
        </p>

        {formError && (
          <p role="alert" className="alert-error mt-4">
            {formError}
          </p>
        )}

        <div className="mt-5 space-y-4">
          {FIELDS.map(({ name, label, rows, ...inputProps }) => {
            const props = {
              ...inputProps,
              id: `checkout-${name}`,
              name,
              className: "field",
              "aria-invalid": Boolean(errors[name]),
            };
            return (
              <div key={name}>
                <label htmlFor={props.id} className="label">
                  {label}
                </label>
                {rows ? (
                  <textarea {...props} rows={rows} />
                ) : (
                  <input {...props} />
                )}
                {errors[name] && (
                  <p className="mt-1 text-xs text-red-700">{errors[name]}</p>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn btn-primary mt-6 w-full"
        >
          {isSubmitting ? "Saving Order..." : "Place order on WhatsApp"}
        </button>
        <p className="mt-3 text-center text-xs text-muted">
          No online payment now. Payment details are shared on WhatsApp.
        </p>
      </form>
    </div>
  );
}
