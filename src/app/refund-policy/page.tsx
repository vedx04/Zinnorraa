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
      sections={[
        {
          heading: "1. Returns & Exchanges",
          body: [
            "Because jewellery is delicate and worn close to the skin, returns or exchanges are accepted only if an item arrives damaged or you receive the wrong piece.",
          ],
        },
        {
          heading: "2. Reporting a Problem",
          body: [
            "Please record an unedited video while opening your parcel and share it with us on WhatsApp as soon as possible after delivery.",
          ],
        },
        {
          heading: "3. Refunds & Replacements",
          body: [
            "Once the issue is verified, we will confirm a replacement (subject to stock) or a refund with you on WhatsApp.",
          ],
        },
        {
          heading: "4. Cancellations",
          body: [
            "Orders can be cancelled on WhatsApp before dispatch, but not after the parcel has been handed to the courier.",
          ],
        },
      ]}
    />
  );
}
