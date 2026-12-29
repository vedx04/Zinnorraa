import type { Metadata } from "next";
import { PolicyPageShell } from "@/components/policy-page-shell";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: `Terms and Conditions for shopping with ${SITE_CONFIG.brandName}.`,
};

export default function TermsPage() {
  return (
    <PolicyPageShell
      eyebrow="Legal"
      title="Terms & Conditions"
      sections={[
        {
          heading: "1. Overview",
          body: [
            "By browsing this website and placing an order, you agree to the terms below.",
          ],
        },
        {
          heading: "2. Availability & Pricing",
          body: [
            "Prices are listed in Indian Rupees (INR) and may change without notice. An order is a request until we confirm it on WhatsApp.",
            "Slight variations in stone placement, polish, or tone may occur in handcrafted jewellery.",
          ],
        },
        {
          heading: "3. Order Confirmation & Payment",
          body: [
            "Orders are confirmed on WhatsApp after checking availability and shipping details. We share payment options there.",
          ],
        },
        {
          heading: "4. Intellectual Property",
          body: [
            "Photography, descriptions, and branding on this website belong to Zinnorraa and may not be reused commercially without permission.",
          ],
        },
      ]}
    />
  );
}
