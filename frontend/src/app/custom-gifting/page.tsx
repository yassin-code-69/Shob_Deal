"use client";

import React, { useState } from "react";
import { Building2, CheckCircle2, Gift, Sparkles } from "lucide-react";
import { api } from "@/lib/api";

export default function CustomGiftingPage() {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [inquiryType, setInquiryType] = useState("Corporate Gifting");
  const [quantity, setQuantity] = useState("25–50 Units");
  const [budgetRange, setBudgetRange] = useState("BDT 50,000 – 1,50,000");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.createInquiry({
        name,
        company,
        phone,
        email,
        inquiryType,
        quantity,
        budgetRange,
        details,
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit inquiry"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      {/* Editorial Hero */}
      <section className="bg-[#173530] text-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 border border-white/25 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d9b38c]">
              <Sparkles className="h-3 w-3" />
              Bespoke &amp; Enterprise Desk
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-tight">
              Corporate Gifting, Brand Personalization &amp; Custom Framing
            </h1>
            <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed">
              Partner with ShobDeal for executive onboarding kits, Eid &amp;
              client appreciation hampers, embossed leather diaries, and
              custom-sized architectural wall frames tailored to your brand
              colors.
            </p>
          </div>
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <img
              src="/images/curated/corporate-hamper.jpg"
              alt="Corporate Gift Box"
              className="aspect-[4/5] w-full object-cover"
            />
            <img
              src="/images/shobdeal/corporate-gift-diary.jpg"
              alt="Custom Leather Diary"
              className="aspect-[4/5] w-full object-cover mt-5"
            />
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Highlights */}
        <div className="lg:col-span-5 space-y-6">
          <h2 className="font-serif text-3xl text-[#0a0a0a]">
            How Our Bespoke Studio Works
          </h2>
          <div className="space-y-4">
            {[
              {
                icon: Building2,
                title: "Brand Debossing & Ribbon Palette",
                desc: "Customize matte black or deep forest-teal boxes with your company crest, satin ribbons, and custom-engraved leather journals.",
              },
              {
                icon: Gift,
                title: "Nikahnama & Personal Commissions",
                desc: "Custom dimensions beyond 20×16 in, bespoke Arabic calligraphy pairings, and gold-foil wedding keepsakes with digital mockup proofs.",
              },
              {
                icon: CheckCircle2,
                title: "Tiered Bulk Pricing & Reliable SLA",
                desc: "Dedicated Dhaka production scheduling for 10 to 500+ units with individual recipient gift cards and multi-address delivery.",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="border border-[#e6e4df] bg-[#faf9f7] p-5 flex gap-4"
              >
                <item.icon className="h-5 w-5 text-[#173530] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-[#0a0a0a]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#5c5c58] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Inquiry Form */}
        <div className="lg:col-span-7">
          {submitted ? (
            <div className="border border-[#e6e4df] bg-[#f5f0e8] p-10 text-center">
              <CheckCircle2 className="h-10 w-10 text-[#173530] mx-auto mb-4" />
              <h3 className="font-serif text-3xl text-[#0a0a0a]">
                Inquiry Received
              </h3>
              <p className="mt-2 text-sm text-[#4a4945] max-w-md mx-auto">
                Thank you, {name}. Our ShobDeal corporate &amp; bespoke desk
                has logged your request and will contact you within 24 hours
                with a tailored proposal.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setDetails("");
                }}
                className="mt-6 bg-[#173530] text-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer"
              >
                Submit Another Request
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="border border-[#e6e4df] bg-white p-6 sm:p-8 space-y-5"
            >
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#173530]">
                Request a Custom Proposal
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#5c5c58] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full border border-[#dcdad4] px-3.5 py-2.5 text-sm focus:border-[#173530] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5c5c58] mb-1.5">
                    Company / Organization
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Optional for personal commissions"
                    className="w-full border border-[#dcdad4] px-3.5 py-2.5 text-sm focus:border-[#173530] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#5c5c58] mb-1.5">
                    Phone / WhatsApp *
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="w-full border border-[#dcdad4] px-3.5 py-2.5 text-sm focus:border-[#173530] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5c5c58] mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full border border-[#dcdad4] px-3.5 py-2.5 text-sm focus:border-[#173530] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-[#5c5c58] mb-1.5">
                    Project Type
                  </label>
                  <select
                    value={inquiryType}
                    onChange={(e) => setInquiryType(e.target.value)}
                    className="w-full border border-[#dcdad4] bg-white px-3 py-2.5 text-xs focus:border-[#173530] focus:outline-none"
                  >
                    <option>Corporate Gifting</option>
                    <option>Custom Wall Gallery</option>
                    <option>Bespoke Nikahnama</option>
                    <option>Bulk Event Favors</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#5c5c58] mb-1.5">
                    Estimated Quantity
                  </label>
                  <input
                    type="text"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full border border-[#dcdad4] px-3 py-2.5 text-xs focus:border-[#173530] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5c5c58] mb-1.5">
                    Budget Range
                  </label>
                  <input
                    type="text"
                    value={budgetRange}
                    onChange={(e) => setBudgetRange(e.target.value)}
                    className="w-full border border-[#dcdad4] px-3 py-2.5 text-xs focus:border-[#173530] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#5c5c58] mb-1.5">
                  Brief &amp; Personalization Details
                </label>
                <textarea
                  rows={4}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Share preferred wood finish, frame dimensions, branding requirements, or target delivery date..."
                  className="w-full border border-[#dcdad4] px-3.5 py-2.5 text-sm focus:border-[#173530] focus:outline-none"
                />
              </div>

              {error && (
                <p className="text-xs text-red-700 bg-red-50 px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#173530] hover:bg-[#102723] text-white py-3.5 text-xs font-semibold uppercase tracking-[0.2em] transition-colors cursor-pointer"
              >
                {submitting ? "Submitting..." : "Submit Bespoke Inquiry"}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
