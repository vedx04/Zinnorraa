import { NextResponse } from "next/server";
import { ApiError, ownerRoute } from "@/lib/api";
import { deleteOrder, updateOrderStatus } from "@/lib/orders";
import { orderStatusSchema } from "@/lib/schemas";

export const PATCH = ownerRoute<{ id: string }>(
  async ({ request, params: { id }, supabase }) => {
    const parsed = orderStatusSchema.safeParse(await request.json());
    if (!parsed.success) {
      throw new ApiError("Invalid order status");
    }
    await updateOrderStatus(id, parsed.data.status, supabase);
    return NextResponse.json({ updated: true });
  }
);

export const DELETE = ownerRoute<{ id: string }>(
  async ({ params: { id }, supabase }) => {
    await deleteOrder(id, supabase);
    return NextResponse.json({ deleted: true });
  }
);
