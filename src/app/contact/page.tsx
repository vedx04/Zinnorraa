import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with ${SITE_CONFIG.brandName} for styling questions, order updates, or custom inquiries.`,
};

export default function ContactPage() {
  const whatsappUrl = SITE_CONFIG.whatsappNumber
    ? `https://wa.me/${SITE_CONFIG.whatsappNumber}`
    : null;

  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent-hover">
          Studio Support
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
          Contact Zinnorraa
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
          Have a question about sizing, plating care, or an existing WhatsApp
          order? Reach our studio directly using the channels below.
        </p>
      </div>

      <div
        role="note"
        className="mt-6 rounded-2xl border border-accent/50 bg-surface px-5 py-4 text-xs leading-relaxed text-foreground"
      >
        <strong className="uppercase tracking-[0.14em] text-accent-hover">
          Placeholder Details — For Owner Review:
        </strong>{" "}
        Please update the placeholder email, studio hours, and city below in{" "}
        <code>src/app/contact/page.tsx</code> before going live.
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-hover">
            WhatsApp Concierge
          </p>
          <h2 className="mt-2 font-serif text-2xl font-medium text-foreground">
            Orders &amp; Styling Help
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Fastest response for availability checks, gift notes, and dispatch
            tracking.
          </p>
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex rounded-full bg-foreground px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-card transition hover:bg-accent"
            >
              Message on WhatsApp
            </a>
          ) : (
            <p className="mt-5 text-xs text-muted">
              Set <code>NEXT_PUBLIC_WHATSAPP_NUMBER</code> in{" "}
              <code>.env.local</code> to enable the direct WhatsApp chat button.
            </p>
          )}
        </div>

        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-hover">
            Instagram
          </p>
          <h2 className="mt-2 font-serif text-2xl font-medium text-foreground">
            {SITE_CONFIG.instagramHandle}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Follow our latest drops, close-up styling reels, and behind-the-scenes
            studio previews.
          </p>
          <a
            href={SITE_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex rounded-full border border-border px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-foreground transition hover:border-foreground"
          >
            Visit Instagram
          </a>
        </div>

        <div className="rounded-3xl border border-border bg-card p-6 sm:col-span-2 sm:p-8">
          <h2 className="font-serif text-2xl font-medium text-foreground">
            Studio Information (Placeholder)
          </h2>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                Email
              </dt>
              <dd className="mt-1 text-foreground">
                [hello@zinnorraa.example]
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                Support Hours
              </dt>
              <dd className="mt-1 text-foreground">
                [Mon – Sat, 11:00 AM – 7:00 PM IST]
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                Studio Location
              </dt>
              <dd className="mt-1 text-foreground">[City, India]</dd>
            </div>
          </dl>
          <div className="mt-6 border-t border-border pt-5 text-xs text-muted">
            Looking for delivery or return rules? Read our{" "}
            <Link
              href="/shipping-policy"
              className="text-foreground underline underline-offset-4"
            >
              Shipping Policy
            </Link>{" "}
            or{" "}
            <Link
              href="/refund-policy"
              className="text-foreground underline underline-offset-4"
            >
              Refund &amp; Return Policy
            </Link>
            .
          </div>
        </div>
      </div>
    </section>
  );
}
