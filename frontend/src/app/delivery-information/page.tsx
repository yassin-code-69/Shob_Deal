import { InfoPageShell } from "@/components/InfoPageShell";

export default function DeliveryInformationPage() {
  return (
    <InfoPageShell
      eyebrow="Shopping"
      title="Delivery Information"
      subtitle="Glass-protected packaging and doorstep courier delivery across Dhaka and all districts of Bangladesh."
      sections={[
        {
          heading: "Delivery Timelines & Fees",
          body: "Inside Dhaka Metro: 24–48 hours (৳ 100 standard delivery fee). Outside Dhaka Nationwide: 48–72 hours via reliable courier partners (৳ 150 standard delivery fee).",
        },
        {
          heading: "Protective Frame Packaging",
          body: "All wooden glass frames are corner-guarded with dense protective cushioning and double-corrugated wrapping before dispatch. Customized items such as personalized Nikahnamas include a digital proof step prior to dispatch.",
        },
      ]}
    />
  );
}
