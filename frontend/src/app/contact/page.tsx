import { InfoPageShell } from "@/components/InfoPageShell";

export default function ContactPage() {
  return (
    <InfoPageShell
      eyebrow="Support"
      title="Contact Us"
      subtitle="Reach our Dhaka team for order assistance, custom frame measurements, or corporate gifting enquiries."
      sections={[
        {
          heading: "Email & Social Channels",
          body: "Email: info.shobdeal@gmail.com · Facebook: facebook.com/shobdeal.bd · Instagram: @shobdeal_ · TikTok: @shobdeal.",
        },
        {
          heading: "Location & Order Tracking",
          body: "Based in South Banasree, Block-G, Dhaka 1219, Bangladesh. You can check any active parcel anytime using your order reference code on our Track Order page.",
        },
      ]}
    />
  );
}
