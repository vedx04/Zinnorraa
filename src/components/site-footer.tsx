import Link from "next/link";
import { SITE_CONFIG } from "@/lib/site";

interface SiteFooterProps {
  showAdminLink: boolean;
}

export function SiteFooter({ showAdminLink }: SiteFooterProps) {
  return (
    <footer className="border-t border-border bg-surface/65 text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link
              href="/"
              className="font-serif text-2xl font-semibold tracking-[0.16em] uppercase"
            >
              {SITE_CONFIG.brandName}
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
              Warm, sculptural jewellery curated for quiet everyday luxury and
              intimate celebrations.
            </p>
            <a
              href={SITE_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-accent-hover hover:underline"
            >
              Instagram {SITE_CONFIG.instagramHandle}
            </a>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>
                <Link href="/shop" className="hover:text-foreground">
                  All Jewellery
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-foreground">
                  Bag &amp; WhatsApp Order
                </Link>
              </li>
              <li>
                <Link href="/#story" className="hover:text-foreground">
                  Our Story
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-foreground">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground">
              Policies
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>
                <Link href="/shipping-policy" className="hover:text-foreground">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-foreground">
                  Refund &amp; Return Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-foreground">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-foreground">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground">
              Ordering
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Curated pieces are ordered directly with our studio on WhatsApp
              for personalised confirmation and dispatch updates.
            </p>
            {showAdminLink && (
              <div className="mt-4">
                <Link
                  href="/admin/products"
                  className="inline-block rounded-full border border-accent/40 bg-card px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-accent-hover hover:bg-accent hover:text-card"
                >
                  Open Owner Portal
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>
            &copy; 2026 {SITE_CONFIG.brandName}. All rights reserved.
          </p>
          <p>Handcrafted aesthetic &middot; Ordered via WhatsApp</p>
        </div>
      </div>
    </footer>
  );
}
