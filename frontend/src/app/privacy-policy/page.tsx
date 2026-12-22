import { InfoPageShell } from "@/components/InfoPageShell";

export default function PrivacyPolicyPage() {
  return (
    <InfoPageShell
      eyebrow="Legal"
      title="Privacy Policy"
      subtitle="How ShobDeal collects and protects customer details submitted through orders and enquiries."
      sections={[
        {
          heading: "Information We Collect",
          body: "When you place an order or submit a corporate enquiry, we collect only the contact, delivery address, and gift message details required to fulfill your order and provide courier updates.",
        },
        {
          heading: "Data Usage & Protection",
          body: "Customer contact details are never sold or shared with third-party marketers. Courier partners receive only the recipient name, phone number, and street address needed for delivery.",
        },
      ]}
    />
  );
}
