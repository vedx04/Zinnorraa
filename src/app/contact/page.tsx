import type { Metadata } from "next";
import Link from "next/link";
import { whatsappUrl } from "@/lib/format";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with ${SITE_CONFIG.brandName} for styling questions, order updates, or custom inquiries.`,
};

export default function ContactPage() {
  const channels = [
    ...(SITE_CONFIG.whatsappNumber
      ? [
          {
            eyebrow: "WhatsApp",
            title: "Orders & Styling Help",
            text: "Availability checks, gift notes, and dispatch updates.",
            href: whatsappUrl(SITE_CONFIG.whatsappNumber),
            action: "Message on WhatsApp",
          },
        ]
      : []),
    {
      eyebrow: "Instagram",
      title: SITE_CONFIG.instagramHandle,
      text: "Follow our latest drops and styling reels.",
      href: SITE_CONFIG.instagramUrl,
      action: "Visit Instagram",
    },
    {
      eyebrow: "Email",
      title: "Write to Us",
      text: SITE_CONFIG.email,
      href: `mailto:${SITE_CONFIG.email}`,
      action: "Send Email",
    },
  ];

  return (
    <section className="container-page max-w-5xl py-10 sm:py-16">
      <div className="border-b border-border pb-6">
        <p className="eyebrow">Studio Support</p>
        <h1 className="page-title mt-2">Contact Zinnorraa</h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
          Have a question about sizing, care, or an existing order? Reach us
          directly.
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {channels.map((channel) => (
          <div
            key={channel.eyebrow}
            className="card flex flex-col items-start p-6"
          >
            <p className="eyebrow">{channel.eyebrow}</p>
            <h2 className="mt-2 font-serif text-2xl font-medium">
              {channel.title}
            </h2>
            <p className="mt-2 max-w-full break-words text-sm text-muted [overflow-wrap:anywhere]">
              {channel.text}
            </p>
            <div className="mt-auto pt-5">
              <a
                href={channel.href}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                {channel.action}
              </a>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-8 text-sm text-muted">
        Delivery or return questions? Read our{" "}
        <Link href="/shipping-policy" className="underline underline-offset-4">
          Shipping Policy
        </Link>{" "}
        or{" "}
        <Link href="/refund-policy" className="underline underline-offset-4">
          Refund &amp; Return Policy
        </Link>
        .
      </p>
    </section>
  );
}
