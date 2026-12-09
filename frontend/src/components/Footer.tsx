"use client";

import React from "react";
import Link from "next/link";
import { Instagram, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  const { settings } = useStore();

  return (
    <footer className="bg-[#0a0a0a] text-white mt-20">
      {/* Top Studio Emblem Strip */}
      <div className="border-b border-white/10 py-14 px-4 sm:px-8 text-center">
        <BrandLogo variant="light" size="lg" />
        <p className="mt-3 text-xs uppercase tracking-[0.26em] text-white/50">
          Made by ShobDeal · Architectural Frames &amp; Bespoke Gifting
        </p>
        <p className="mt-4 max-w-xl mx-auto text-sm text-white/70 leading-relaxed">
          Handcrafted wooden glass wall frames, sacred Islamic calligraphy,
          heirloom Nikahnamas, and personalized corporate gift hampers delivered
          across Bangladesh.
        </p>
      </div>

      {/* Multi-column Directory */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50 mb-4">
            Collections
          </h3>
          <ul className="space-y-2.5 text-sm text-white/80">
            <li>
              <Link
                href="/shop?category=islamic-calligraphy"
                className="hover:text-white transition-colors"
              >
                Islamic Calligraphy
              </Link>
            </li>
            <li>
              <Link
                href="/shop?category=wall-art-frames"
                className="hover:text-white transition-colors"
              >
                Wall Art &amp; Frames
              </Link>
            </li>
            <li>
              <Link
                href="/shop?category=nikahnama-memory"
                className="hover:text-white transition-colors"
              >
                Nikahnama &amp; Memory
              </Link>
            </li>
            <li>
              <Link
                href="/shop?category=gallery-sets"
                className="hover:text-white transition-colors"
              >
                Multi-Frame Gallery Sets
              </Link>
            </li>
            <li>
              <Link
                href="/shop?category=corporate-gifting"
                className="hover:text-white transition-colors"
              >
                Corporate &amp; Gift Boxes
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50 mb-4">
            Client Services
          </h3>
          <ul className="space-y-2.5 text-sm text-white/80">
            <li>
              <Link
                href="/custom-gifting"
                className="hover:text-white transition-colors"
              >
                Bulk Corporate Inquiries
              </Link>
            </li>
            <li>
              <Link
                href="/track-order"
                className="hover:text-white transition-colors"
              >
                Track Your Order
              </Link>
            </li>
            <li>
              <Link
                href="/checkout"
                className="hover:text-white transition-colors"
              >
                Express Checkout
              </Link>
            </li>
            <li>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 text-[#8cc2b7] hover:text-white transition-colors"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin Management Portal
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50 mb-4">
            Studio &amp; Contact
          </h3>
          <ul className="space-y-3 text-sm text-white/80">
            <li className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-[#b8845e] shrink-0 mt-0.5" />
              <span>{settings.storeAddress}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-[#b8845e] shrink-0" />
              <span>{settings.supportEmail}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-[#b8845e] shrink-0" />
              <span>{settings.whatsappNumber}</span>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50 mb-4">
            Social &amp; Payments
          </h3>
          <div className="flex flex-wrap gap-2 mb-6">
            <a
              href="https://www.facebook.com/shobdeal.bd"
              target="_blank"
              rel="noreferrer"
              className="border border-white/20 px-3 py-1.5 text-xs hover:border-white transition-colors"
            >
              Facebook /shobdeal.bd
            </a>
            <span className="inline-flex items-center gap-1.5 border border-white/20 px-3 py-1.5 text-xs text-white/80">
              <Instagram className="h-3.5 w-3.5" /> @shobdeal_
            </span>
          </div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-white/50 mb-2">
            Accepted Across Bangladesh
          </p>
          <div className="flex flex-wrap gap-1.5 text-[11px] text-white/80">
            <span className="bg-white/10 px-2.5 py-1">Cash on Delivery</span>
            <span className="bg-white/10 px-2.5 py-1">bKash</span>
            <span className="bg-white/10 px-2.5 py-1">Nagad</span>
            <span className="bg-white/10 px-2.5 py-1">Bank / Corporate PO</span>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10 px-4 sm:px-8 py-5">
        <div className="mx-auto max-w-[1440px] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-white/50">
          <span>
            © {new Date().getFullYear()} ShobDeal Bangladesh. All rights
            reserved.
          </span>
          <span>24–72h Delivery · 14-Day Glass &amp; Frame Protection Guarantee</span>
        </div>
      </div>
    </footer>
  );
}
