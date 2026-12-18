import type { Metadata } from "next";
import { PolicyPageShell } from "@/components/policy-page-shell";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: `Shipping and dispatch timelines for ${SITE_CONFIG.brandName}.`,
};

export default function ShippingPolicyPage() {
  return (
    <PolicyPageShell
      eyebrow="Delivery"
      title="Shipping Policy"
      lastUpdated="[Placeholder Date — Update Before Launch]"
      sections={[
        {
          heading: "1. Processing & Dispatch Time",
          body: [
            "[Placeholder] Ready-to-ship pieces are typically packed and dispatched within [2–3 business days] after order confirmation and payment on WhatsApp.",
          ],
        },
        {
          heading: "2. Delivery Timelines Across India",
          body: [
            "[Placeholder] Standard pan-India delivery takes approximately [4–7 business days] after dispatch, depending on your city or PIN code. Remote locations may take slightly longer.",
          ],
        },
        {
          heading: "3. Shipping Charges",
          body: [
            "[Placeholder] Shipping charges (if applicable, or free shipping threshold such as orders above ₹1,999) will be confirmed clearly in your WhatsApp order summary before payment.",
          ],
        },
        {
          heading: "4. Order Tracking",
          body: [
            "[Placeholder] Once dispatched, tracking details and courier partner links are sent directly to your WhatsApp number.",
          ],
        },
      ]}
    />
  );
}
