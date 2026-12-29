import type { Metadata } from "next";
import { PolicyPageShell } from "@/components/policy-page-shell";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: `Shipping and dispatch information for ${SITE_CONFIG.brandName}.`,
};

export default function ShippingPolicyPage() {
  return (
    <PolicyPageShell
      eyebrow="Delivery"
      title="Shipping Policy"
      sections={[
        {
          heading: "1. Processing & Dispatch",
          body: [
            "Orders are packed and dispatched after confirmation and payment on WhatsApp. We share the expected dispatch date when we confirm your order.",
          ],
        },
        {
          heading: "2. Delivery Timelines",
          body: [
            "Delivery time depends on your city and PIN code. Remote locations may take longer.",
          ],
        },
        {
          heading: "3. Shipping Charges",
          body: [
            "Any shipping charge is confirmed with you on WhatsApp before payment.",
          ],
        },
        {
          heading: "4. Order Tracking",
          body: [
            "Once your parcel is dispatched, we send the tracking details to your WhatsApp number.",
          ],
        },
      ]}
    />
  );
}
