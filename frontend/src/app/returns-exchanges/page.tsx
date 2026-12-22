import { InfoPageShell } from "@/components/InfoPageShell";

export default function ReturnsExchangesPage() {
  return (
    <InfoPageShell
      eyebrow="Shopping"
      title="Returns & Exchanges"
      subtitle="Every parcel is backed by our 14-day glass and frame protection guarantee."
      sections={[
        {
          heading: "Transit Damage Replacement",
          body: "If any frame or glass arrives damaged in transit, share a quick photo with our support team on WhatsApp or via info.shobdeal@gmail.com within 48 hours of delivery and we will replace it free of charge.",
        },
        {
          heading: "Returns & Custom Items",
          body: "Standard unused items may be returned or exchanged within 14 days in original packaging. Personalized orders (custom Nikahnamas, monogrammed diaries, and corporate logo runs) begin production after your digital proof approval.",
        },
      ]}
    />
  );
}
