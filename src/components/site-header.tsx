"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/cart-provider";

interface SiteHeaderProps {
  showAdminLink: boolean;
}

export function SiteHeader({ showAdminLink }: SiteHeaderProps) {
  const { itemCount, isHydrated, openDrawer } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop" },
    { href: "/#story", label: "Story" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {mobileMenuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>

          <Link
            href="/"
            className="font-serif text-2xl font-semibold tracking-[0.16em] text-foreground uppercase sm:text-[1.65rem]"
          >
            Zinnorraa
          </Link>
        </div>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-xs font-medium uppercase tracking-[0.18em] text-muted transition hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
          {showAdminLink && (
            <Link
              href="/admin/products"
              className="rounded-full border border-accent/40 bg-surface px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-accent-hover transition hover:bg-accent hover:text-card"
            >
              Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/cart"
            className="hidden text-xs font-medium uppercase tracking-[0.16em] text-muted transition hover:text-foreground sm:inline-block mr-2"
          >
            Cart
          </Link>
          <button
            type="button"
            onClick={openDrawer}
            className="relative inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium uppercase tracking-[0.15em] text-foreground transition hover:border-accent hover:text-accent-hover"
            aria-label={`Open shopping bag${isHydrated && itemCount > 0 ? `, ${itemCount} items` : ""}`}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 7h12l1 13H5L6 7z" />
              <path d="M9 7a3 3 0 0 1 6 0" />
            </svg>
            <span>Bag</span>
            {isHydrated && itemCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-semibold text-card">
                {itemCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-border bg-card px-6 py-4 md:hidden"
        >
          <ul className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-1.5 text-sm font-medium uppercase tracking-[0.16em] text-foreground"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1.5 text-sm font-medium uppercase tracking-[0.16em] text-foreground"
              >
                Bag &amp; Checkout
              </Link>
            </li>
            {showAdminLink && (
              <li>
                <Link
                  href="/admin/products"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-block rounded-full border border-accent/40 bg-surface px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.16em] text-accent-hover"
                >
                  Owner Admin (Local)
                </Link>
              </li>
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}
