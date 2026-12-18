import { notFound } from "next/navigation";
import { NextResponse } from "next/server";

export function isAdminEnabled(): boolean {
  return process.env.NODE_ENV === "development";
}

export function assertAdminPageOrNotFound(): void {
  if (!isAdminEnabled()) {
    notFound();
  }
}

export function getAdminBlockedApiResponse(): NextResponse | null {
  if (!isAdminEnabled()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return null;
}
