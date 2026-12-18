import type { Metadata } from "next";
import { CartCheckoutView } from "@/components/cart-checkout-view";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Bag & WhatsApp Checkout",
  description: `Review your Zinnorraa jewellery bag and place your order directly on WhatsApp.`,
  openGraph: {
    title: `Bag & Checkout | ${SITE_CONFIG.brandName}`,
    description: `Review your Zinnorraa jewellery bag and place your order directly on WhatsApp.`,
    url: `${SITE_CONFIG.siteUrl}/cart`,
  },
};

export default function CartPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent-hover">
          Your Order
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
          Bag &amp; Checkout
        </h1>
      </div>

      <CartCheckoutView />
    </section>
  );
}
