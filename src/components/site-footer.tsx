import Link from "next/link";
import { SITE_CONFIG } from "@/lib/site";

const FOOTER_COLUMNS = [
  {
    title: "Explore",
    links: [
      { href: "/shop", label: "All Jewellery" },
      { href: "/cart", label: "Bag & WhatsApp Order" },
      { href: "/#story", label: "Our Story" },
      { href: "/contact", label: "Contact Us" },
    ],
  },
  {
    title: "Policies",
    links: [
      { href: "/shipping-policy", label: "Shipping Policy" },
      { href: "/refund-policy", label: "Refund & Return Policy" },
      { href: "/privacy-policy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms & Conditions" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface/65">
      <div className="container-page py-12">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          <div className="col-span-2">
            <Link
              href="/"
              className="font-serif text-2xl font-semibold uppercase tracking-[0.16em]"
            >
              {SITE_CONFIG.brandName}
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
              Warm, sculptural jewellery curated for quiet everyday luxury and
              intimate celebrations. Ordered with us on WhatsApp.
            </p>
            <p className="mt-4 flex flex-col items-start gap-2 text-sm">
              <a
                href={SITE_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent-hover hover:underline"
              >
                Instagram {SITE_CONFIG.instagramHandle}
              </a>
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="break-all text-accent-hover hover:underline"
              >
                {SITE_CONFIG.email}
              </a>
            </p>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title}>
              <h2 className="text-xs font-semibold uppercase tracking-[0.2em]">
                {column.title}
              </h2>
              <ul className="mt-3 text-sm text-muted">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-block py-1.5 hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="mt-10 border-t border-border pt-6 text-xs text-muted">
          &copy; 2026 {SITE_CONFIG.brandName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
