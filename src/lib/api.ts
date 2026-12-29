import type { SupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { getOwnerSession } from "@/lib/admin-guard";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status = 400,
    readonly code?: string
  ) {
    super(message);
  }
}

export function errorResponse(error: unknown): NextResponse {
  const message =
    error instanceof Error ? error.message : "Something went wrong";
  const { status, code } =
    error instanceof ApiError ? error : { status: 400, code: undefined };
  return NextResponse.json({ error: message, code }, { status });
}

/** Route handler wrapper: owner-only, with every failure returned as JSON. */
export function ownerRoute<P>(
  handler: (args: {
    request: Request;
    params: P;
    supabase: SupabaseClient;
  }) => Promise<Response>
) {
  return async (request: Request, context: { params: Promise<P> }) => {
    try {
      const session = await getOwnerSession();
      if (session.status !== "authorized") {
        throw new ApiError("Please sign in again as the store owner.", 404);
      }
      return await handler({
        request,
        params: await context.params,
        supabase: session.supabase,
      });
    } catch (error) {
      return errorResponse(error);
    }
  };
}
