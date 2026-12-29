import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminLogoutButton } from "@/components/admin-logout-button";
import { requireOwnerOrRedirect } from "@/lib/admin-guard";

export const metadata: Metadata = {
  title: "Owner Studio",
  robots: { index: false, follow: false },
};

const NAV_LINKS = [
  { href: "/admin/products", label: "Products", primary: false },
  { href: "/admin/products/new", label: "+ Add Product", primary: true },
  { href: "/admin/orders", label: "Orders", primary: false },
  { href: "/shop", label: "View Shop", primary: false },
];

async function OwnerNavBar() {
  const { user } = await requireOwnerOrRedirect();

  return (
    <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-accent/45 bg-surface p-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0">
        <p className="eyebrow">Owner Studio</p>
        <p className="mt-1 truncate text-xs text-muted">
          Signed in as {user.email}
        </p>
      </div>
      <nav
        aria-label="Admin navigation"
        className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
      >
        {NAV_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`btn ${link.primary ? "btn-primary" : "btn-secondary"}`}
          >
            {link.label}
          </Link>
        ))}
        <div className="col-span-2 grid">
          <AdminLogoutButton />
        </div>
      </nav>
    </div>
  );
}

export default function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="container-page py-6 sm:py-10">
      <Suspense fallback={<div className="skeleton mb-6 h-20" />}>
        <OwnerNavBar />
      </Suspense>
      {children}
    </div>
  );
}
