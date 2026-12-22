import { InfoPageShell } from "@/components/InfoPageShell";

export default function MaterialsFinishesPage() {
  return (
    <InfoPageShell
      eyebrow="Services"
      title="Materials & Finishes"
      subtitle="Every ShobDeal frame and keepsake box is specified for visual calm and everyday durability."
      sections={[
        {
          heading: "Seasoned Wood & Four Finishes",
          body: "Our frames are precision-mitered from seasoned hardwood in four signature finishes: Natural Wood, Matte Black, Crisp White, and Rich Walnut, complete with moisture-sealed backing boards and brass hanging mounts.",
        },
        {
          heading: "Archival Printing & Crystal Glass",
          body: "Artwork is printed with fade-resistant pigment inks on 260gsm archival matte stock and sealed behind scratch-resistant protective glass.",
        },
      ]}
    />
  );
}
