import { InfoPageShell } from "@/components/InfoPageShell";

export default function TermsConditionsPage() {
  return (
    <InfoPageShell
      eyebrow="Legal"
      title="Terms & Conditions"
      subtitle="Standard terms governing orders, customized items, and deliveries placed through ShobDeal."
      sections={[
        {
          heading: "Orders & Pricing",
          body: "All prices are listed in Bangladeshi Taka (BDT ৳). Delivery charges (৳ 100 inside Dhaka, ৳ 150 nationwide) and optional gift wrapping fees are itemized clearly prior to order confirmation.",
        },
        {
          heading: "Custom & Personalized Proofs",
          body: "For customized Nikahnama frames, monogrammed boxes, and corporate bulk orders, production begins once you confirm the digital layout proof.",
        },
      ]}
    />
  );
}
