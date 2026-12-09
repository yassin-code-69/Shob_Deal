import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: "ShobDeal | Curated Wall Frames, Islamic Calligraphy & Bespoke Gifting",
  description:
    "Architectural wooden glass wall frames, sacred Islamic calligraphy, heirloom Nikahnamas, and personalized corporate gift boxes crafted in Dhaka, Bangladesh.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-white text-[#0a0a0a] antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
