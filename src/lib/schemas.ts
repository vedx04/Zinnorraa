import { z } from "zod";

export const PRODUCT_CATEGORIES = [
  "Earrings",
  "Necklaces",
  "Bracelets",
  "Rings",
  "Other",
] as const;

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "paid",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const productImagePathSchema = z
  .string()
  .trim()
  .refine(
    (value) =>
      /^https:\/\/[a-z0-9.-]+\/storage\/v1\/object\/public\/product-images\/[a-z0-9-]+\/[a-zA-Z0-9._-]+\.webp(?:\?.*)?$/.test(
        value
      ) ||
      /^\/products\/[a-z0-9]+(?:-[a-z0-9]+)*\/[a-zA-Z0-9._-]+\.webp$/.test(
        value
      ),
    "Image must be a valid WebP URL in product-images storage"
  );

export const productSchema = z.object({
  id: z.string().trim().min(1),
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters")
    .max(120),
  slug: z
    .string()
    .trim()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must be lowercase alphanumeric with hyphens"
    ),
  description: z
    .string()
    .trim()
    .min(1, "Description is required")
    .max(2500),
  price: z.coerce
    .number()
    .finite()
    .min(0, "Price cannot be negative")
    .max(10000000),
  images: z
    .array(productImagePathSchema)
    .min(1, "At least one product image is required")
    .max(10),
  category: z.string().trim().min(2, "Category is required").max(60),
  inStock: z.boolean(),
  isPublished: z.boolean(),
  createdAt: z.string(),
});

export type Product = z.infer<typeof productSchema>;

export const createProductInputSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Product name must be at least 2 characters")
      .max(120),
    description: z
      .string()
      .trim()
      .min(5, "Description must be at least 5 characters")
      .max(2500),
    price: z.coerce
      .number()
      .finite()
      .min(0, "Price cannot be negative")
      .max(10000000),
    category: z.string().trim().min(2, "Category is required").max(60),
    inStock: z.boolean(),
    isPublished: z.boolean().default(true),
    images: z
      .array(productImagePathSchema)
      .min(1, "Please upload at least one image")
      .max(10),
  })
  .refine((data) => !data.isPublished || data.price > 0, {
    message: "Published products must have a price greater than ₹0",
    path: ["price"],
  });

export type CreateProductInput = z.infer<typeof createProductInputSchema>;

export const updateProductInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters")
    .max(120)
    .optional(),
  description: z
    .string()
    .trim()
    .min(5, "Description must be at least 5 characters")
    .max(2500)
    .optional(),
  price: z.coerce
    .number()
    .finite()
    .min(0, "Price cannot be negative")
    .max(10000000)
    .optional(),
  category: z.string().trim().min(2, "Category is required").max(60).optional(),
  inStock: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  images: z
    .array(productImagePathSchema)
    .min(1, "Please upload at least one image")
    .max(10)
    .optional(),
});

export type UpdateProductInput = z.infer<typeof updateProductInputSchema>;

export const checkoutFormSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(100),
  phone: z
    .string()
    .trim()
    .regex(
      /^[+\d\s()-]{8,20}$/,
      "Please enter a valid phone or WhatsApp number"
    ),
  address: z
    .string()
    .trim()
    .min(
      10,
      "Please enter your complete delivery address (street, city, PIN code)"
    )
    .max(500),
  notes: z.string().trim().max(400).optional().default(""),
  website: z.string().max(100).optional().default(""),
});

export type CheckoutFormInput = z.infer<typeof checkoutFormSchema>;

export const orderCreatePayloadSchema = z.object({
  customer: checkoutFormSchema,
  items: z
    .array(
      z.object({
        productId: z.string().uuid("Invalid product ID"),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1, "Your shopping bag is empty")
    .max(25),
});

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  category: string;
  quantity: number;
}

export interface OrderItemRecord {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  quantity: number;
  priceAtPurchase: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  notes: string;
  total: number;
  status: OrderStatus;
  createdAt: string;
  items: OrderItemRecord[];
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

export interface WhatsAppOrderLineItem {
  productName: string;
  quantity: number;
  priceAtPurchase: number;
}

export function buildWhatsAppOrderMessage(params: {
  orderRef: string;
  items: WhatsAppOrderLineItem[];
  total: number;
  customer: Pick<CheckoutFormInput, "name" | "phone" | "address" | "notes">;
}): string {
  const { orderRef, items, total, customer } = params;

  const itemLines = items.map(
    (item, index) =>
      `${index + 1}. ${item.productName} × ${item.quantity} — ${formatINR(
        item.priceAtPurchase * item.quantity
      )} (${formatINR(item.priceAtPurchase)} each)`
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

export function normalizeWhatsAppDigits(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}
