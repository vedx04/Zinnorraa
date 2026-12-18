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
      lastUpdated="[Placeholder Date — Update Before Launch]"
      sections={[
        {
          heading: "1. Overview",
          body: [
            "Welcome to Zinnorraa. By browsing this website and placing an order inquiry via WhatsApp, you agree to the terms outlined below.",
          ],
        },
        {
          heading: "2. Product Availability & Pricing",
          body: [
            "All prices are listed in Indian Rupees (INR) and are subject to change without prior notice. Pieces are curated in small batches; submitting an order message on WhatsApp is an order request until confirmed by our studio.",
            "Slight variations in stone placement, polish, or tone may occur naturally in handcrafted jewellery and are part of each piece's character.",
          ],
        },
        {
          heading: "3. Order Confirmation & Payment",
          body: [
            "[Placeholder] Orders are confirmed directly on WhatsApp after verifying piece availability and shipping details. Accepted payment methods (such as UPI or bank transfer) will be shared by Zinnorraa on WhatsApp.",
          ],
        },
        {
          heading: "4. Intellectual Property",
          body: [
            "All photography, product descriptions, branding, and visual elements on this website belong to Zinnorraa and may not be reproduced commercially without permission.",
          ],
        },
      ]}
    />
  );
}
