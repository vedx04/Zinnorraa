import { NextResponse } from "next/server";
import { z } from "zod";
import { requireOwnerApi } from "@/lib/admin-guard";
import { updateOrderStatus } from "@/lib/orders";
import { ORDER_STATUSES } from "@/lib/schemas";

const updateStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireOwnerApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const { id } = await context.params;
  try {
    const body = (await request.json()) as unknown;
    const parsed = updateStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid order status" },
        { status: 400 }
      );
    }

    const updated = await updateOrderStatus(
      id,
      parsed.data.status,
      auth.supabase
    );
    if (!updated) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ order: updated });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to update order";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
