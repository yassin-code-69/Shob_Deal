"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { api } from "@/lib/api";
import { useStore } from "@/context/StoreContext";

const HOW_IT_WORKS = [
  {
    num: "01",
    title: "Tell Us About Your Requirements",
    desc: "Share your occasion, quantity, preferred box style or framed editions, and target delivery timeline.",
  },
  {
    num: "02",
    title: "We Curate",
    desc: "Our Dhaka gifting desk prepares tailored combinations, branding options, and transparent BDT pricing.",
  },
  {
    num: "03",
    title: "You Approve",
    desc: "Review layout proofs, monogram placements, ribbon palettes, and gift card wording before production.",
  },
  {
    num: "04",
    title: "Delivered with Care",
    desc: "Carefully packed and delivered to your office or directly to individual recipient doorsteps across Bangladesh.",
  },
];

const CORPORATE_OCCASIONS = [
  "Ramadan",
  "Eid",
  "International Women's Day",
  "Mother's Day",
  "Father's Day",
  "New Year",
  "Employee Appreciation",
  "Client Appreciation",
  "Corporate Onboarding",
  "Business Milestones",
  "Corporate Events",
];

const CORPORATE_CATEGORIES = [
  {
    title: "Executive Leather Sets",
    desc: "Monogrammed hardbound leatherette diaries, brass pens, and rigid presentation boxes.",
    href: "/products/executive-brand-gift-hamper",
  },
  {
    title: "Branded Drinkware",
    desc: "Ceramic vessels and matte desk drinkware curated inside branded corporate hampers.",
    href: "#enquiry-form",
  },
  {
    title: "Bulk Gift Hampers",
    desc: "Ribbon-tied collector boxes tailored for seasonal gifting, summits, and teams.",
    href: "/shop?category=corporate-gifting",
  },
  {
    title: "Branded Wall Frames",
    desc: "Solid timber glass frames for office lobbies, milestone awards, and appreciation plaques.",
    href: "/shop?category=wall-art-frames",
  },
  {
    title: "Custom Gift Collections",
    desc: "Mix frames, journals, chocolates, or pantry jars into bespoke combinations.",
    href: "/build-your-own",
  },
];

export default function CorporatePage() {
  const { settings } = useStore();
  const cleanPhone = (settings.whatsappNumber || "+8801711000000").replace(
    /[^\d]/g,
    ""
  );

  // Exact 8 Enquiry Form fields
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [occasion, setOccasion] = useState("Client Appreciation");
  const [quantity, setQuantity] = useState("");
  const [budgetPerGift, setBudgetPerGift] = useState("");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError("");

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!emailOk) {
      setError("Please enter a valid email address.");
      return;
    }
    if (phone.trim().length < 7) {
      setError("Please enter a valid phone number.");
      return;
    }

    setSubmitting(true);
    try {
      await api.createInquiry({
        name: fullName.trim(),
        company: companyName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        inquiryType: `Corporate: ${occasion}`,
        quantity: quantity.trim(),
        budgetRange: budgetPerGift.trim()
          ? `BDT ${budgetPerGift.trim()} per gift`
          : "",
        details: details.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit enquiry."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F2EEE6] text-[#242321]">
      {/* 01. CORPORATE HERO (following thesunnah.store/pages/corporate-gifting) */}
      <section className="bg-[#29453F] text-[#F2EEE6] py-20 sm:py-24 px-4 sm:px-8 text-center">
        <div className="mx-auto max-w-3xl">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#F2EEE6]/75">
            Corporate Gifting
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl font-normal mt-3 leading-[1.06]">
            Gifts that make an impression.
          </h1>
          <p className="mt-5 max-w-xl mx-auto text-sm sm:text-base text-[#F2EEE6]/85 leading-relaxed">
            Executive leather sets, branded desk boxes, custom wall frames, and
            seasonal hampers thoughtfully curated and delivered across
            Bangladesh.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#enquiry-form"
              className="bg-[#643940] hover:bg-[#522e34] text-[#F2EEE6] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
            >
              Send an Enquiry
            </a>
            <a
              href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                "Hello ShobDeal! I'd like to discuss a corporate gifting order."
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 border border-[#F2EEE6]/45 hover:bg-[#F2EEE6]/10 text-[#F2EEE6] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Corporate Team
            </a>
          </div>
        </div>
      </section>

      {/* 02. TRUSTED BY (Honest verified capabilities without fabricated logos) */}
      <section className="border-b border-[#242321]/12 py-10 px-4 sm:px-8 text-center">
        <div className="mx-auto max-w-5xl">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#29453F] font-semibold mb-3">
            Built for Organizations &amp; Teams Across Bangladesh
          </p>
          <p className="font-serif text-xl sm:text-2xl text-[#242321]/85">
            Brand Personalization · Design Proofs · Multi-Address Delivery ·
            Dedicated Corporate Desk
          </p>
        </div>
      </section>

      {/* 03. HOW IT WORKS — 4 Columns */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-10 py-16 sm:py-20">
        <p className="text-[10px] uppercase tracking-[0.22em] text-[#643940] font-semibold">
          How It Works
        </p>
        <h2 className="font-serif text-3xl sm:text-4xl text-[#242321] mt-2">
          From Brief to Doorstep
        </h2>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
          {HOW_IT_WORKS.map((step) => (
            <div
              key={step.num}
              className="pt-5 border-t border-[#29453F]"
            >
              <span className="font-serif text-lg text-[#643940]">
                {step.num}
              </span>
              <h3 className="font-serif text-2xl text-[#242321] mt-2">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-[#57544f] leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 04. GIFTING OCCASIONS + 05. CORPORATE COLLECTION / CATALOGUE */}
      <section
        id="occasions"
        className="mx-auto max-w-[1280px] px-4 sm:px-10 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start"
      >
        <div className="lg:col-span-6">
          <p className="text-[10px] uppercase tracking-[0.22em] text-[#643940] font-semibold">
            For Every Season
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#242321] mt-2">
            Gifting Occasions
          </h2>
          <div className="mt-6 flex flex-wrap gap-2.5">
            {CORPORATE_OCCASIONS.map((occ) => (
              <button
                key={occ}
                type="button"
                onClick={() => {
                  setOccasion(occ);
                  document
                    .getElementById("enquiry-form")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className="px-4 py-2 rounded-full border border-[#242321]/20 bg-white/60 hover:border-[#29453F] hover:bg-[#29453F] hover:text-[#F2EEE6] text-xs font-medium transition-colors cursor-pointer"
              >
                {occ}
              </button>
            ))}
          </div>
          <p className="mt-6 text-sm text-[#57544f] leading-relaxed">
            Whether preparing leadership welcome boxes, seasonal Ramadan and Eid
            hampers, or appreciation gifts for company milestones, every
            collection can be customized with your brand crest and message card.
          </p>
        </div>

        {/* 05. Corporate Collection / Catalogue */}
        <div
          id="collection"
          className="lg:col-span-6 bg-[#EAE4D8] border border-[#242321]/14 p-7 sm:p-9 space-y-6"
        >
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#643940] font-semibold">
              Corporate Collection
            </p>
            <h3 className="font-serif text-3xl text-[#242321] mt-1">
              The ShobDeal Corporate Catalogue
            </h3>
          </div>

          <div className="divide-y divide-[#242321]/12 border-t border-b border-[#242321]/12">
            {CORPORATE_CATEGORIES.map((cat) => (
              <Link
                key={cat.title}
                href={cat.href}
                className="block py-3 group"
              >
                <p className="text-sm font-medium text-[#242321] group-hover:text-[#29453F]">
                  {cat.title}
                </p>
                <p className="text-xs text-[#57544f] mt-0.5">{cat.desc}</p>
              </Link>
            ))}
          </div>

          <a
            href="#enquiry-form"
            className="inline-block border border-[#29453F] text-[#29453F] hover:bg-[#29453F] hover:text-[#F2EEE6] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
          >
            Request the Catalogue
          </a>
        </div>
      </section>

      {/* 06. CORPORATE ENQUIRY FORM (Exact 8 Fields) */}
      <section
        id="enquiry-form"
        className="bg-[#29453F] text-[#F2EEE6] py-16 sm:py-20 px-4 sm:px-8"
      >
        <div className="mx-auto max-w-3xl">
          <p className="text-[10px] uppercase tracking-[0.22em] text-[#F2EEE6]/75 font-semibold">
            Enquiries
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl mt-2">
            Tell Us About Your Gifting
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-[#F2EEE6]/80">
            Share your requirements below and our corporate desk will reach out
            with tailored options and pricing.
          </p>

          {submitted ? (
            <div className="mt-8 border border-[#F2EEE6]/25 bg-[#242321]/25 p-8 text-center">
              <CheckCircle2 className="h-9 w-9 text-[#F2EEE6] mx-auto mb-3" />
              <h3 className="font-serif text-3xl">Enquiry Received</h3>
              <p className="mt-2 text-sm text-[#F2EEE6]/85 max-w-md mx-auto">
                Thank you, {fullName}. Your corporate gifting request for{" "}
                <strong>{companyName}</strong> has been saved and routed to the
                ShobDeal studio team.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setDetails("");
                }}
                className="mt-6 bg-[#F2EEE6] text-[#242321] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
              >
                Submit Another Enquiry
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#F2EEE6]/80 mb-1.5">
                  1. Full Name *
                </label>
                <input
                  required
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full border border-[#F2EEE6]/35 bg-transparent px-3.5 py-3 text-sm text-[#F2EEE6] placeholder:text-[#F2EEE6]/45 focus:border-[#F2EEE6] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#F2EEE6]/80 mb-1.5">
                  2. Company Name *
                </label>
                <input
                  required
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full border border-[#F2EEE6]/35 bg-transparent px-3.5 py-3 text-sm text-[#F2EEE6] placeholder:text-[#F2EEE6]/45 focus:border-[#F2EEE6] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#F2EEE6]/80 mb-1.5">
                  3. Email Address *
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-[#F2EEE6]/35 bg-transparent px-3.5 py-3 text-sm text-[#F2EEE6] placeholder:text-[#F2EEE6]/45 focus:border-[#F2EEE6] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#F2EEE6]/80 mb-1.5">
                  4. Phone Number *
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full border border-[#F2EEE6]/35 bg-transparent px-3.5 py-3 text-sm text-[#F2EEE6] placeholder:text-[#F2EEE6]/45 focus:border-[#F2EEE6] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#F2EEE6]/80 mb-1.5">
                  5. Occasion
                </label>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="w-full border border-[#F2EEE6]/35 bg-[#29453F] px-3.5 py-3 text-sm text-[#F2EEE6] focus:border-[#F2EEE6] focus:outline-none"
                >
                  {CORPORATE_OCCASIONS.map((occ) => (
                    <option key={occ} value={occ}>
                      {occ}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#F2EEE6]/80 mb-1.5">
                  6. Number of Gifts
                </label>
                <input
                  type="text"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="e.g., 50 boxes"
                  className="w-full border border-[#F2EEE6]/35 bg-transparent px-3.5 py-3 text-sm text-[#F2EEE6] placeholder:text-[#F2EEE6]/45 focus:border-[#F2EEE6] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#F2EEE6]/80 mb-1.5">
                  7. Budget Per Gift (BDT)
                </label>
                <input
                  type="text"
                  value={budgetPerGift}
                  onChange={(e) => setBudgetPerGift(e.target.value)}
                  placeholder="e.g., ৳ 2,500 – ৳ 3,500"
                  className="w-full border border-[#F2EEE6]/35 bg-transparent px-3.5 py-3 text-sm text-[#F2EEE6] placeholder:text-[#F2EEE6]/45 focus:border-[#F2EEE6] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#F2EEE6]/80 mb-1.5">
                  8. Additional Requirements
                </label>
                <textarea
                  rows={4}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Logo debossing, ribbon colors, delivery timeline, or custom items..."
                  className="w-full border border-[#F2EEE6]/35 bg-transparent px-3.5 py-3 text-sm text-[#F2EEE6] placeholder:text-[#F2EEE6]/45 focus:border-[#F2EEE6] focus:outline-none"
                />
              </div>

              {error && (
                <p className="sm:col-span-2 bg-[#643940] text-[#F2EEE6] px-4 py-2.5 text-xs">
                  {error}
                </p>
              )}

              <div className="sm:col-span-2 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-[#643940] hover:bg-[#522e34] disabled:opacity-60 text-[#F2EEE6] px-9 py-4 text-xs font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer"
                >
                  {submitting ? "Sending..." : "Send Enquiry"}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
