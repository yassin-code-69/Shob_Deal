import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "ShobDeal | Curated Home Décor, Bespoke Gift Hampers & Corporate Gifting",
  description:
    "Contemporary wooden glass wall frames, sacred Islamic calligraphy, artisanal gift hampers, and corporate gifting from ShobDeal Dhaka.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cardo:ital,wght@0,400;0,700;1,400&family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#F2EEE6] text-[#242321] antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
