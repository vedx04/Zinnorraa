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
      sections={[
        {
          heading: "1. Information We Collect",
          body: [
            "When you place an order, we collect your name, phone/WhatsApp number, delivery address, and any order notes you enter. These are saved with your order in our database.",
            "Your shopping bag is stored in your own browser until you place an order.",
          ],
        },
        {
          heading: "2. How We Use Your Information",
          body: [
            "We use your details to confirm your order, coordinate payment, arrange shipping, and provide customer support.",
            "We do not sell or rent your contact details.",
          ],
        },
        {
          heading: "3. Third-Party Services",
          body: [
            "This website relies on hosting and database providers to store order information. Placing an order opens WhatsApp (a Meta service) so you can send your order message. Interactions on WhatsApp or Instagram are governed by their own privacy policies.",
          ],
        },
        {
          heading: "4. Contact & Data Requests",
          body: [
            `To ask about your information or request deletion of your order records, email ${SITE_CONFIG.email} or message us on Instagram (${SITE_CONFIG.instagramHandle}).`,
          ],
        },
      ]}
    />
  );
}
