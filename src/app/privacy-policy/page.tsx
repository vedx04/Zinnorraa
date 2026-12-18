import type { Metadata } from "next";
import { PolicyPageShell } from "@/components/policy-page-shell";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy for ${SITE_CONFIG.brandName}.`,
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyPageShell
      eyebrow="Legal"
      title="Privacy Policy"
      lastUpdated="[Placeholder Date — Update Before Launch]"
      sections={[
        {
          heading: "1. Information We Collect",
          body: [
            "When you place an order through Zinnorraa, we ask for your name, phone/WhatsApp number, delivery address, and any optional order notes directly within the WhatsApp checkout message you choose to send.",
            "Your shopping bag is stored locally in your own browser (localStorage) and is not transmitted to any database or third-party tracking server by this website.",
          ],
        },
        {
          heading: "2. How We Use Your Information",
          body: [
            "We use the details you share over WhatsApp solely to confirm your jewellery order, coordinate payment, arrange tracked shipping, and provide customer support.",
            "[Placeholder] Zinnorraa does not sell, rent, or trade customer contact details with third parties.",
          ],
        },
        {
          heading: "3. Third-Party Services",
          body: [
            "Clicking 'Place order on WhatsApp' redirects you to WhatsApp (a Meta service) so you can send your pre-filled order message. Interactions inside WhatsApp or Instagram (@zinnorraa._) are governed by their respective privacy policies.",
          ],
        },
        {
          heading: "4. Contact & Data Requests",
          body: [
            "[Placeholder] For questions about your personal information or to request deletion of past order records, please message us on Instagram (@zinnorraa._) or email [hello@zinnorraa.example].",
          ],
        },
      ]}
    />
  );
}
