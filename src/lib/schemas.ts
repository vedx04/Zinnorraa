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

export const MAX_PRODUCT_IMAGES = 10;
export const MAX_ITEM_QTY = 20;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  images: string[];
  category: string;
  inStock: boolean;
  isPublished: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  category: string;
  quantity: number;
}

export interface OrderLineItem {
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
  items: Array<OrderLineItem & { id: string }>;
}

export const productFormSchema = z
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
      .min(0, "Price cannot be negative")
      .max(10000000),
    category: z.string().trim().min(2, "Category is required").max(60),
    inStock: z.boolean(),
    isPublished: z.boolean(),
  })
  .refine((data) => !data.isPublished || data.price > 0, {
    message: "Published products must have a price greater than ₹0",
    path: ["price"],
  });

export type ProductFields = z.infer<typeof productFormSchema>;

export const productToggleSchema = z
  .object({
    inStock: z.boolean().optional(),
    isPublished: z.boolean().optional(),
  })
  .strict();

export const orderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});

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
  notes: z.string().trim().max(400).default(""),
  website: z.string().max(100).default(""),
});

export type CheckoutForm = z.infer<typeof checkoutFormSchema>;

export const orderCreatePayloadSchema = z.object({
  customer: checkoutFormSchema,
  items: z
    .array(
      z.object({
        productId: z.string().uuid("Invalid product ID"),
        quantity: z.number().int().min(1).max(MAX_ITEM_QTY),
      })
    )
    .min(1, "Your shopping bag is empty")
    .max(25),
});
