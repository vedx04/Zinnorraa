import type { Metadata } from "next";
import { PolicyPageShell } from "@/components/policy-page-shell";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Refund & Return Policy",
  description: `Refund, exchange, and return policy for ${SITE_CONFIG.brandName}.`,
};

export default function RefundPolicyPage() {
  return (
    <PolicyPageShell
      eyebrow="Customer Care"
      title="Refund & Return Policy"
      lastUpdated="[Placeholder Date — Update Before Launch]"
      sections={[
        {
          heading: "1. Eligibility for Returns & Exchanges",
          body: [
            "[Placeholder] Due to hygiene and the delicate nature of handcrafted jewellery, Zinnorraa accepts returns or exchanges only if an item arrives damaged in transit or if you receive an incorrect piece.",
            "For hygiene reasons, earrings and customised orders are not eligible for general change-of-mind returns unless defective on arrival.",
          ],
        },
        {
          heading: "2. Unboxing Video Requirement",
          body: [
            "[Placeholder] To help us resolve transit damage or missing item claims swiftly, please record a clear, unedited 360-degree parcel unboxing video from the moment the sealed package is opened and share it on WhatsApp within [48 hours] of delivery.",
          ],
        },
        {
          heading: "3. Refund & Replacement Process",
          body: [
            "[Placeholder] Once verified, we will offer a replacement piece (subject to stock availability) or a refund to your original payment method within [5–7 business days].",
          ],
        },
        {
          heading: "4. Cancellations",
          body: [
            "[Placeholder] Orders may be cancelled via WhatsApp before dispatch. Once a parcel has been handed over to our courier partner, cancellations are no longer possible.",
          ],
        },
      ]}
    />
  );
}
