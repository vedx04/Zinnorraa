import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminLogoutButton } from "@/components/admin-logout-button";
import { requireOwnerOrRedirect } from "@/lib/admin-guard";

export const metadata: Metadata = {
  title: "Owner Studio",
  robots: {
    index: false,
    follow: false,
  },
};

async function ProtectedOwnerShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireOwnerOrRedirect();

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-accent/45 bg-surface px-4 py-4 text-sm text-foreground sm:px-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent-hover">
            Zinnorraa Owner Studio
          </p>
          <p className="mt-1 text-xs text-muted">
            Signed in as <span className="font-medium text-foreground">{user.email}</span>{" "}
            &middot; Changes go live on the storefront automatically.
          </p>
        </div>

        <nav
          aria-label="Admin navigation"
          className="flex flex-wrap items-center gap-2"
        >
          <Link
            href="/admin/products"
            className="rounded-full border border-border bg-card px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-foreground transition hover:border-foreground"
          >
            Products
          </Link>
          <Link
            href="/admin/products/new"
            className="rounded-full bg-foreground px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-card transition hover:bg-accent"
          >
            + Add Product
          </Link>
          <Link
            href="/admin/orders"
            className="rounded-full border border-border bg-card px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-foreground transition hover:border-foreground"
          >
            Orders
          </Link>
          <Link
            href="/shop"
            className="rounded-full border border-border px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-muted transition hover:border-foreground hover:text-foreground"
          >
            View Shop
          </Link>
          <AdminLogoutButton />
        </nav>
      </div>

      {children}
    </div>
  );
}

export default function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="h-20 animate-pulse rounded-2xl bg-surface" />
        </div>
      }
    >
      <ProtectedOwnerShell>{children}</ProtectedOwnerShell>
    </Suspense>
  );
}
