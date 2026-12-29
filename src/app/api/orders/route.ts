import { NextResponse } from "next/server";
import { createOrderViaRpc } from "@/lib/orders";
import { checkRateLimit } from "@/lib/rate-limit";
import { orderCreatePayloadSchema } from "@/lib/schemas";
import { isSupabaseConfigured } from "@/lib/supabase/env";

function extractClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const limit = checkRateLimit(`orders:${ip}`, 10, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many order attempts. Please wait ${limit.retryAfterSeconds} seconds and try again.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Order service is not configured yet. Please set Supabase environment variables.",
      },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as unknown;
    const parsed = orderCreatePayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid order details",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    if (parsed.data.customer.website && parsed.data.customer.website.trim()) {
      return NextResponse.json(
        { error: "Unable to process order request." },
        { status: 400 }
      );
    }

    const created = await createOrderViaRpc(
      parsed.data.customer,
      parsed.data.items
    );

    return NextResponse.json(
      {
        orderNumber: created.orderNumber,
        total: created.total,
        items: created.items,
      },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to save your order";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
