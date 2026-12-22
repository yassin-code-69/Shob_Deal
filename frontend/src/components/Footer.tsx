"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  const { settings, setActiveModal } = useStore();
  const cleanPhone = (settings.whatsappNumber || "+8801711000000").replace(
    /[^\d]/g,
    ""
  );

  return (
    <footer className="bg-[#242321] text-[#F2EEE6] mt-20">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 pt-14 pb-10">
        {/* Multi-Column Soho Home Footer Grid (NO Our Studio or Studio Visits) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-8 gap-y-10 pb-12 border-b border-[#F2EEE6]/12">
          {/* Col 1: About & Shopping */}
          <div className="space-y-6">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F2EEE6]/55 mb-3">
                About
              </h3>
              <ul className="space-y-2 text-[13px] text-[#F2EEE6]/85">
                <li>
                  <Link href="/our-story" className="hover:text-white">
                    Our Story
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F2EEE6]/55 mb-3">
                Shopping
              </h3>
              <ul className="space-y-2 text-[13px] text-[#F2EEE6]/85">
                <li>
                  <Link
                    href="/build-your-own?tab=gift-cards"
                    className="hover:text-white"
                  >
                    Gift Cards
                  </Link>
                </li>
                <li>
                  <Link
                    href="/delivery-information"
                    className="hover:text-white"
                  >
                    Delivery Information
                  </Link>
                </li>
                <li>
                  <Link href="/returns-exchanges" className="hover:text-white">
                    Returns &amp; Exchanges
                  </Link>
                </li>
                <li>
                  <Link href="/faqs" className="hover:text-white">
                    FAQs
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Col 2: Services & Editorial */}
          <div className="space-y-6">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F2EEE6]/55 mb-3">
                Services
              </h3>
              <ul className="space-y-2 text-[13px] text-[#F2EEE6]/85">
                <li>
                  <Link href="/materials-finishes" className="hover:text-white">
                    Materials &amp; Finishes
                  </Link>
                </li>
                <li>
                  <Link href="/corporate" className="hover:text-white">
                    Corporate Gifting
                  </Link>
                </li>
                <li>
                  <Link href="/build-your-own" className="hover:text-white">
                    Bespoke Services
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F2EEE6]/55 mb-3">
                Editorial
              </h3>
              <ul className="space-y-2 text-[13px] text-[#F2EEE6]/85">
                <li>
                  <Link href="/journal" className="hover:text-white">
                    The Journal
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Col 3: Support & Legal */}
          <div className="space-y-6">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F2EEE6]/55 mb-3">
                Support
              </h3>
              <ul className="space-y-2 text-[13px] text-[#F2EEE6]/85">
                <li>
                  <Link href="/contact" className="hover:text-white">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link href="/track-order" className="hover:text-white">
                    Track Order
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 text-[#F2EEE6]/70 hover:text-white pt-1"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" /> Admin Portal
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F2EEE6]/55 mb-3">
                Legal
              </h3>
              <ul className="space-y-2 text-[13px] text-[#F2EEE6]/85">
                <li>
                  <Link href="/privacy-policy" className="hover:text-white">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms-conditions" className="hover:text-white">
                    Terms &amp; Conditions
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Col 4-6: Newsletter ("The ShobDeal Edit") + Social Media */}
          <div className="col-span-2 sm:col-span-3 lg:col-span-3 flex flex-col justify-between space-y-6">
            <div className="max-w-md">
              <h3 className="font-serif text-2xl text-[#F2EEE6]">
                The ShobDeal Edit
              </h3>
              <p className="mt-2 text-xs text-[#F2EEE6]/75 leading-relaxed">
                Receive notes on new frame collections, gifting occasion
                releases, and interior styling guides from our Dhaka team.
              </p>
              <button
                type="button"
                onClick={() => setActiveModal("newsletter")}
                className="mt-4 inline-block border border-[#F2EEE6]/45 hover:bg-[#29453F] hover:border-[#29453F] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#F2EEE6] transition-colors cursor-pointer"
              >
                Subscribe
              </button>
            </div>

            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F2EEE6]/55 mb-2.5">
                Social Media
              </h4>
              <div className="flex flex-wrap gap-5 text-[13px] text-[#F2EEE6]/85">
                <a
                  href="https://www.facebook.com/shobdeal.bd"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white underline-offset-4 hover:underline"
                >
                  Facebook
                </a>
                <a
                  href="https://www.instagram.com/shobdeal_/"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white underline-offset-4 hover:underline"
                >
                  Instagram
                </a>
                <a
                  href={`https://wa.me/${cleanPhone}`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white underline-offset-4 hover:underline"
                >
                  WhatsApp
                </a>
                <a
                  href="https://www.tiktok.com/@shobdeal"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white underline-offset-4 hover:underline"
                >
                  TikTok
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Wordmark & Copyright Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#F2EEE6]/55">
          <span>
            © {new Date().getFullYear()} ShobDeal Bangladesh. All rights
            reserved.
          </span>
          <BrandLogo variant="light" size="sm" />
          <span>{settings.supportEmail} · BDT (৳)</span>
        </div>
      </div>
    </footer>
  );
}
