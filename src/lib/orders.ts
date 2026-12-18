import type { SupabaseClient } from "@supabase/supabase-js";
import { connection } from "next/server";
import {
  type CheckoutFormInput,
  type OrderItemRecord,
  type OrderRecord,
  type OrderStatus,
  ORDER_STATUSES,
  type WhatsAppOrderLineItem,
} from "@/lib/schemas";
import { createAnonSupabaseClient } from "@/lib/supabase/anon";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface RpcOrderItem {
  product_id: string;
  product_name: string;
  quantity: number;
  price_at_purchase: number | string;
}

interface RpcCreateOrderResponse {
  order_id: string;
  order_number: string;
  total: number | string;
  items: RpcOrderItem[];
}

export interface CreatedOrderResult {
  orderId: string;
  orderNumber: string;
  total: number;
  items: WhatsAppOrderLineItem[];
}

export async function createOrderViaRpc(
  customer: Pick<CheckoutFormInput, "name" | "phone" | "address" | "notes">,
  items: Array<{ productId: string; quantity: number }>
): Promise<CreatedOrderResult> {
  const supabase = createAnonSupabaseClient();

  const { data, error } = await supabase.rpc("create_order", {
    customer: {
      name: customer.name,
      phone: customer.phone,
      address: customer.address,
      notes: customer.notes ?? "",
    },
    items: items.map((item) => ({
      product_id: item.productId,
      quantity: item.quantity,
    })),
  });

  if (error || !data) {
    throw new Error(error?.message || "Unable to place order right now");
  }

  const result = data as RpcCreateOrderResponse;
  return {
    orderId: result.order_id,
    orderNumber: result.order_number,
    total: Number(result.total),
    items: (result.items ?? []).map((item) => ({
      productName: item.product_name,
      quantity: Number(item.quantity),
      priceAtPurchase: Number(item.price_at_purchase),
    })),
  };
}

interface OrderRow {
  id: string;
  order_number: string;
  customer_name: string;
  phone: string;
  address: string;
  notes: string;
  total: number | string;
  status: string;
  created_at: string;
  order_items: Array<{
    id: string;
    order_id: string;
    product_id: string;
    product_name: string;
    quantity: number;
    price_at_purchase: number | string;
  }> | null;
}

function mapOrderRow(row: OrderRow): OrderRecord {
  const validStatus = ORDER_STATUSES.includes(row.status as OrderStatus)
    ? (row.status as OrderStatus)
    : "pending";

  const items: OrderItemRecord[] = (row.order_items ?? []).map((item) => ({
    id: item.id,
    orderId: item.order_id,
    productId: item.product_id,
    productName: item.product_name,
    quantity: Number(item.quantity),
    priceAtPurchase: Number(item.price_at_purchase),
  }));

  return {
    id: row.id,
    orderNumber: row.order_number,
    customerName: row.customer_name,
    phone: row.phone,
    address: row.address,
    notes: row.notes,
    total: Number(row.total),
    status: validStatus,
    createdAt: row.created_at,
    items,
  };
}

export async function getAdminOrders(
  supabaseClient?: SupabaseClient
): Promise<OrderRecord[]> {
  await connection();
  const supabase = supabaseClient ?? (await createServerSupabaseClient());

  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, order_number, customer_name, phone, address, notes, total, status, created_at, order_items (id, order_id, product_id, product_name, quantity, price_at_purchase)"
    )
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load orders: ${error.message}`);
  }

  return ((data ?? []) as OrderRow[]).map(mapOrderRow);
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  supabaseClient?: SupabaseClient
): Promise<OrderRecord | null> {
  const supabase = supabaseClient ?? (await createServerSupabaseClient());

  const { data, error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId)
    .select(
      "id, order_number, customer_name, phone, address, notes, total, status, created_at, order_items (id, order_id, product_id, product_name, quantity, price_at_purchase)"
    )
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to update order status: ${error.message}`);
  }

  return data ? mapOrderRow(data as OrderRow) : null;
}
