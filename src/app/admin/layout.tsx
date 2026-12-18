import type { Metadata } from "next";
import Link from "next/link";
import { assertAdminPageOrNotFound } from "@/lib/admin-guard";

export const metadata: Metadata = {
  title: "Owner Portal (Local Only)",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  assertAdminPageOrNotFound();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6 rounded-2xl border border-accent/45 bg-surface px-5 py-4 text-sm text-foreground flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent-hover">
            Local Owner Studio
          </p>
          <p className="mt-1 text-sm text-foreground">
            After adding products, commit and push to publish the live site.
          </p>
        </div>

        <nav
          aria-label="Admin navigation"
          className="flex flex-wrap items-center gap-2.5"
        >
          <Link
            href="/admin/products"
            className="rounded-full border border-border bg-card px-4 py-2 text-xs font-medium uppercase tracking-[0.15em] text-foreground transition hover:border-foreground"
          >
            All Products
          </Link>
          <Link
            href="/admin/products/new"
            className="rounded-full bg-foreground px-4 py-2 text-xs font-medium uppercase tracking-[0.15em] text-card transition hover:bg-accent"
          >
            + Add Product
          </Link>
          <Link
            href="/shop"
            className="rounded-full border border-border px-4 py-2 text-xs font-medium uppercase tracking-[0.15em] text-muted transition hover:border-foreground hover:text-foreground"
          >
            View Shop
          </Link>
        </nav>
      </div>

      {children}
    </div>
  );
}
