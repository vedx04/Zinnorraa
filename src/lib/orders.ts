import type { SupabaseClient } from "@supabase/supabase-js";
import { ApiError } from "@/lib/api";
import type {
  CheckoutForm,
  OrderLineItem,
  OrderRecord,
  OrderStatus,
} from "@/lib/schemas";
import { createAnonSupabaseClient } from "@/lib/supabase/anon";

const COLUMNS =
  "id, order_number, customer_name, phone, address, notes, total, status, created_at, order_items (id, product_name, quantity, price_at_purchase)";

interface LineItemRow {
  product_name: string;
  quantity: number;
  price_at_purchase: number | string;
}

interface OrderRow {
  id: string;
  order_number: string;
  customer_name: string;
  phone: string;
  address: string;
  notes: string;
  total: number | string;
  status: OrderStatus;
  created_at: string;
  order_items: Array<LineItemRow & { id: string }>;
}

function toLineItem(row: LineItemRow): OrderLineItem {
  return {
    productName: row.product_name,
    quantity: Number(row.quantity),
    priceAtPurchase: Number(row.price_at_purchase),
  };
}

function toOrder(row: OrderRow): OrderRecord {
  return {
    id: row.id,
    orderNumber: row.order_number,
    customerName: row.customer_name,
    phone: row.phone,
    address: row.address,
    notes: row.notes,
    total: Number(row.total),
    status: row.status,
    createdAt: row.created_at,
    items: row.order_items.map((item) => ({
      id: item.id,
      ...toLineItem(item),
    })),
  };
}

export async function createOrder(
  customer: CheckoutForm,
  items: Array<{ productId: string; quantity: number }>
) {
  const { data, error } = await createAnonSupabaseClient().rpc("create_order", {
    customer: {
      name: customer.name,
      phone: customer.phone,
      address: customer.address,
      notes: customer.notes,
    },
    items: items.map((item) => ({
      product_id: item.productId,
      quantity: item.quantity,
    })),
  });

  if (error || !data) {
    throw new Error(error?.message || "Unable to place order right now");
  }

  const result = data as {
    order_number: string;
    total: number | string;
    items: LineItemRow[];
  };
  return {
    orderNumber: result.order_number,
    total: Number(result.total),
    items: result.items.map(toLineItem),
  };
}

export async function getAdminOrders(
  supabase: SupabaseClient
): Promise<OrderRecord[]> {
  const { data, error } = await supabase
    .from("orders")
    .select(COLUMNS)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load orders: ${error.message}`);
  }
  return (data as OrderRow[]).map(toOrder);
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
  supabase: SupabaseClient
): Promise<void> {
  const { data, error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to update order status: ${error.message}`);
  }
  if (!data) {
    throw new ApiError("Order not found", 404);
  }
}

export async function deleteOrder(
  id: string,
  supabase: SupabaseClient
): Promise<void> {
  const { data, error } = await supabase
    .from("orders")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to delete order: ${error.message}`);
  }
  // Without a delete policy, RLS silently removes nothing.
  if (!data) {
    throw new ApiError(
      "Order was not deleted. Run supabase/allow-delete.sql once in the Supabase SQL Editor, then try again.",
      409
    );
  }
}
