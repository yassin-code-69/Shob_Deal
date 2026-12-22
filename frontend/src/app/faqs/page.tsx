import { InfoPageShell } from "@/components/InfoPageShell";

export default function FaqsPage() {
  return (
    <InfoPageShell
      eyebrow="Shopping"
      title="Frequently Asked Questions"
      subtitle="Answers to common questions about frame sizes, finishes, custom gifting, and payment."
      sections={[
        {
          heading: "What frame sizes and finishes do you offer?",
          body: "Most wall frames are available in 12×10 in, 16×12 in, and 20×16 in, with custom sizing available upon request. Standard solid timber finishes are Natural Wood, Black, White, and Walnut.",
        },
        {
          heading: "What payment methods are accepted?",
          body: "We accept Cash on Delivery nationwide, as well as bKash and Nagad at checkout.",
        },
        {
          heading: "Can I send an order directly as a gift?",
          body: "Yes—toggle 'This is a gift' on any product page or at checkout to add satin ribbon wrapping, a custom occasion message card, and the option to hide pricing on the packing slip.",
        },
      ]}
    />
  );
}
