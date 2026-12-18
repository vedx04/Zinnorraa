import { z } from "zod";

export const PRODUCT_CATEGORIES = [
  "Necklaces",
  "Earrings",
  "Rings",
  "Bracelets & Bangles",
  "Bridal & Festive",
  "Everyday Minimal",
] as const;

export const productImagePathSchema = z
  .string()
  .trim()
  .regex(
    /^\/products\/[a-z0-9]+(?:-[a-z0-9]+)*\/[a-zA-Z0-9._-]+\.webp$/,
    "Image path must be a valid WebP path under /products/<slug>/"
  );

export const productSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(2, "Product name must be at least 2 characters").max(120),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase alphanumeric with hyphens"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(2500),
  price: z.number().finite().positive("Price must be greater than 0").max(10000000),
  images: z.array(productImagePathSchema).min(1, "At least one product image is required").max(10),
  category: z.string().trim().min(2, "Category is required").max(60),
  inStock: z.boolean(),
  isPublished: z.boolean(),
  createdAt: z.string().datetime(),
});

export type Product = z.infer<typeof productSchema>;

export const createProductInputSchema = z.object({
  name: z.string().trim().min(2, "Product name must be at least 2 characters").max(120),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(2500),
  price: z.coerce
    .number()
    .finite()
    .positive("Price must be greater than 0")
    .max(10000000),
  category: z.string().trim().min(2, "Category is required").max(60),
  inStock: z.boolean(),
  isPublished: z.boolean().default(true),
  images: z.array(productImagePathSchema).min(1, "Please upload at least one image").max(10),
});

export type CreateProductInput = z.infer<typeof createProductInputSchema>;

export const updateProductInputSchema = createProductInputSchema.partial();

export type UpdateProductInput = z.infer<typeof updateProductInputSchema>;

export const checkoutFormSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{8,20}$/, "Please enter a valid phone or WhatsApp number"),
  address: z
    .string()
    .trim()
    .min(10, "Please enter your complete delivery address (street, city, PIN code)")
    .max(500),
  notes: z.string().trim().max(400).optional().default(""),
});

export type CheckoutFormInput = z.infer<typeof checkoutFormSchema>;

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  category: string;
  quantity: number;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

export function generateOrderReference(now: Date = new Date()): string {
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `ZN-${yyyy}${mm}${dd}-${suffix}`;
}

export function buildWhatsAppOrderMessage(params: {
  orderRef: string;
  items: CartItem[];
  customer: CheckoutFormInput;
}): string {
  const { orderRef, items, customer } = params;
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const itemLines = items.map(
    (item, index) =>
      `${index + 1}. ${item.name} × ${item.quantity} — ${formatINR(item.price * item.quantity)} (${formatINR(item.price)} each)`
  );

  const lines = [
    `Hello Zinnorraa! I would like to place an order.`,
    ``,
    `Order Reference: ${orderRef}`,
    ``,
    `Items:`,
    ...itemLines,
    ``,
    `Order Total: ${formatINR(total)}`,
    ``,
    `Customer Details:`,
    `Name: ${customer.name}`,
    `Phone: ${customer.phone}`,
    `Delivery Address: ${customer.address}`,
  ];

  if (customer.notes && customer.notes.trim().length > 0) {
    lines.push(`Notes: ${customer.notes.trim()}`);
  }

  return lines.join("\n");
}
