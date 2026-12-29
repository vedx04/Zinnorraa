import type { CheckoutForm, OrderLineItem } from "@/lib/schemas";

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

export function formatOrderDate(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso));
}

export function whatsappUrl(digits: string, message?: string): string {
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits}${query}`;
}

export function normalizeWhatsAppDigits(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 ? `91${digits}` : digits;
}

export function buildWhatsAppOrderMessage({
  orderRef,
  items,
  total,
  customer,
}: {
  orderRef: string;
  items: OrderLineItem[];
  total: number;
  customer: CheckoutForm;
}): string {
  const lines = [
    "Hello Zinnorraa! I would like to place an order.",
    "",
    `Order Reference: ${orderRef}`,
    "",
    "Items:",
    ...items.map(
      (item, index) =>
        `${index + 1}. ${item.productName} × ${item.quantity} — ${formatINR(
          item.priceAtPurchase * item.quantity
        )} (${formatINR(item.priceAtPurchase)} each)`
    ),
    "",
    `Order Total: ${formatINR(total)}`,
    "",
    "Customer Details:",
    `Name: ${customer.name}`,
    `Phone: ${customer.phone}`,
    `Delivery Address: ${customer.address}`,
  ];

  if (customer.notes) {
    lines.push(`Notes: ${customer.notes}`);
  }

  return lines.join("\n");
}
