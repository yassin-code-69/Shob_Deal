import { InfoPageShell } from "@/components/InfoPageShell";

export default function OurStoryPage() {
  return (
    <InfoPageShell
      eyebrow="About ShobDeal"
      title="Our Story"
      subtitle="A contemporary framing and bespoke gifting house based in Dhaka, dedicated to enduring materials, quiet typography, and thoughtful presentation."
      sections={[
        {
          heading: "Rooted in Craftsmanship",
          body: "ShobDeal began with a simple observation: meaningful homes and thoughtful gifts deserve better than disposable prints and hurried packaging. Every frame we craft pairs seasoned timber molding with protective crystal-clear glass and archival fine-art stock.",
        },
        {
          heading: "From Sacred Calligraphy to Corporate Gifting",
          body: "Whether preparing a 4 Qul wall suite, a custom Nikahnama heirloom, or branded executive gift hampers for Dhaka teams, our focus stays the same—clean proportions, honest materials, and reliable nationwide delivery.",
        },
      ]}
    />
  );
}
