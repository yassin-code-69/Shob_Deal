"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Frame,
  Gift,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { api } from "@/lib/api";
import {
  HEADER_FILTER_TABS,
  filterProductsByHeaderTab,
} from "@/data/navigation";
import { ProductCard } from "@/components/ProductCard";
import type { Category, Product } from "@/types";

export default function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getCategories(), api.getProducts()])
      .then(([cats, prods]) => {
        setCategories(cats);
        setProducts(prods);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filteredProducts =
    activeCategory === "all"
      ? products.slice(0, 8)
      : filterProductsByHeaderTab(products, activeCategory).slice(0, 8);

  return (
    <div className="bg-white">
      {/* 1. Contained Cover Hero + 2 Editorial Feature Segments Underneath */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-8 pt-6 pb-12 space-y-4">
        {/* Cover Banner (same horizontal bounds as the 2 cards below) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="relative w-full min-h-[440px] sm:min-h-[520px] lg:min-h-[560px] overflow-hidden bg-[#141414] group flex items-end"
        >
          <img
            src="/images/shobdeal/cover-gallery.jpg"
            alt="ShobDeal Curated Living Room Gallery Wall"
            className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/15" />

          <div className="relative z-10 w-full p-6 sm:p-10 lg:p-12 text-white">
            <span className="inline-flex w-fit items-center gap-1.5 bg-white/15 backdrop-blur-md px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-white mb-4">
              <Sparkles className="h-3 w-3 text-[#d9b38c]" />
              ShobDeal Architectural Studio · Dhaka
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight leading-[1.05] max-w-3xl">
              Walls That Hold Faith, Memory &amp; Quiet Luxury.
            </h1>
            <p className="mt-4 max-w-xl text-sm sm:text-[15px] text-white/85 leading-relaxed">
              Hand-finished wooden glass wall frames, sacred Islamic
              calligraphy, bespoke Nikahnamas, and tailored corporate gift
              hampers—crafted in Dhaka with protective glass &amp; timeless
              proportions.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 bg-white text-[#0a0a0a] hover:bg-[#173530] hover:text-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
              >
                Explore Collections <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/custom-gifting"
                className="inline-flex items-center gap-2 border border-white/50 bg-black/25 backdrop-blur-sm text-white hover:bg-white hover:text-[#0a0a0a] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
              >
                Corporate &amp; Custom Orders
              </Link>
            </div>
          </div>
        </motion.div>

        {/* 2 Feature Segments Side-by-Side Underneath */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12 }}
              className="relative min-h-[300px] sm:min-h-[340px] overflow-hidden bg-[#173530] group"
            >
              <img
                src="/images/shobdeal/4-qul-collection.jpg"
                alt="4 Qul Sacred Calligraphy Set"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <div className="relative z-10 flex h-full flex-col justify-end p-6 sm:p-8 text-white">
                <span className="text-[10px] uppercase tracking-[0.2em] text-white/75">
                  Sacred Edition
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl mt-1">
                  4 Qul Calligraphy Suite
                </h2>
                <Link
                  href="/products/4-qul-sacred-calligraphy-set"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-white underline underline-offset-4 hover:text-[#d9b38c]"
                >
                  Shop 4-Frame Set <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.22 }}
              className="relative min-h-[300px] sm:min-h-[340px] overflow-hidden bg-[#141414] group"
            >
              <img
                src="/images/curated/corporate-hamper.jpg"
                alt="Executive Branded Corporate Hamper"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <div className="relative z-10 flex h-full flex-col justify-end p-6 sm:p-8 text-white">
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#d9b38c]">
                  Brand Personalization
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl mt-1">
                  Corporate Gift Boxes
                </h2>
                <Link
                  href="/shop?category=corporate-gifting"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-white underline underline-offset-4 hover:text-[#d9b38c]"
                >
                  Explore Hampers <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>
        </div>
      </section>

      {/* 2. Architectural Category Carousel / Grid */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-8 py-10 border-t border-[#efede8]">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#173530]">
              Curated Categories
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#0a0a0a] mt-1">
              Shop by Edition
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0a0a0a] underline underline-offset-4 hover:text-[#173530]"
          >
            Explore All
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat, idx) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
            >
              <Link
                href={`/shop?category=${cat.slug}`}
                className="group relative block aspect-[4/5] overflow-hidden bg-[#f6f5f2] border border-[#eceae4]"
              >
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute bottom-3.5 left-3.5 right-3.5 text-white">
                  <p className="text-xs sm:text-[13px] font-semibold tracking-wide leading-snug">
                    {cat.name}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.14em] text-white/75 group-hover:text-white">
                    View <ArrowRight className="h-2.5 w-2.5" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. Filterable Signature Catalog Grid */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-8 py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-9">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#173530]">
              Signature Catalog
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#0a0a0a] mt-1">
              Crafted for Modern Spaces &amp; Meaningful Gifts
            </h2>
          </div>

          {/* Animated Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`relative px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                activeCategory === "all"
                  ? "text-white"
                  : "text-[#0a0a0a] bg-[#f6f5f2] hover:bg-[#eceae4]"
              }`}
            >
              {activeCategory === "all" && (
                <motion.span
                  layoutId="homeFilterPill"
                  className="absolute inset-0 bg-[#173530]"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.45 }}
                />
              )}
              <span className="relative z-10">Featured All</span>
            </button>

            {HEADER_FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`relative px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  activeCategory === tab.id
                    ? "text-white"
                    : "text-[#0a0a0a] bg-[#f6f5f2] hover:bg-[#eceae4]"
                }`}
              >
                {activeCategory === tab.id && (
                  <motion.span
                    layoutId="homeFilterPill"
                    className="absolute inset-0 bg-[#173530]"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.45 }}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="space-y-3">
                <div className="aspect-[4/5] bg-[#f3f1ec] animate-pulse" />
                <div className="h-4 w-3/4 bg-[#f3f1ec] animate-pulse" />
                <div className="h-3 w-1/2 bg-[#f3f1ec] animate-pulse" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="border border-[#e6e4df] bg-[#faf9f7] py-14 px-6 text-center">
            <p className="font-serif text-2xl text-[#0a0a0a]">
              {HEADER_FILTER_TABS.find((t) => t.id === activeCategory)?.label} —
              Collection Coming Soon
            </p>
            <p className="mt-2 text-xs text-[#6d6b66]">
              Explore our active editions or request a custom order from our
              Dhaka studio.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
            {filteredProducts.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        )}

        <div className="mt-12 text-center">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 border border-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-white px-9 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
          >
            View Complete Catalog ({products.length} Editions)
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* 4. Craftsmanship Pillars (GenuineTask specs + ILYN monochrome clarity) */}
      <section className="bg-[#f6f5f2] border-y border-[#e6e4df] py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 border border-[#e6e4df]">
              <Frame className="h-6 w-6 text-[#173530] mb-4" />
              <h3 className="font-serif text-2xl text-[#0a0a0a]">
                Four Signature Wood Finishes
              </h3>
              <p className="mt-2 text-sm text-[#5c5c58] leading-relaxed">
                Every frame is precision-mitered in seasoned Natural Wood,
                Matte Black, Crisp White, or Rich Walnut—sized in 12×10&quot;,
                16×12&quot;, 20×16&quot;, or custom dimensions.
              </p>
            </div>
            <div className="bg-white p-8 border border-[#e6e4df]">
              <ShieldCheck className="h-6 w-6 text-[#173530] mb-4" />
              <h3 className="font-serif text-2xl text-[#0a0a0a]">
                Crystal Glass &amp; Archival Print
              </h3>
              <p className="mt-2 text-sm text-[#5c5c58] leading-relaxed">
                Vibrant fade-resistant archival inks sealed behind
                scratch-resistant protective glass and moisture-sealed backing
                boards for lasting museum clarity.
              </p>
            </div>
            <div className="bg-white p-8 border border-[#e6e4df]">
              <Gift className="h-6 w-6 text-[#173530] mb-4" />
              <h3 className="font-serif text-2xl text-[#0a0a0a]">
                Signature Satin Gifting
              </h3>
              <p className="mt-2 text-sm text-[#5c5c58] leading-relaxed">
                Toggle &ldquo;This is a gift&rdquo; on any order for satin
                ribbon wrapping, personalized calligraphy message cards, price
                hiding, and branded corporate boxes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Deep Forest-Teal Corporate Bulk Gifting & Custom Studio Split Section */}
      <section className="bg-[#173530] text-white py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-block border border-white/25 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d9b38c]">
              Bespoke Studio · Dhaka
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl leading-[1.08]">
              Corporate Bulk Gifting &amp; Brand Personalization
            </h2>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed">
              From 50+ logo-debossed executive leather diary hampers to tailored
              client appreciation boxes and custom-sized wall frames—our Dhaka
              atelier handles design proofs, brand personalization, and
              doorstep delivery.
            </p>
            <ul className="space-y-2.5 text-sm text-white/85 pt-2">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#d9b38c] shrink-0" />
                Free digital layout preview prior to production
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#d9b38c] shrink-0" />
                Dedicated corporate tier pricing for 10+ &amp; 50+ boxes
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#d9b38c] shrink-0" />
                Satin-ribboned ShobDeal gift boxes &amp; handwritten cards
              </li>
            </ul>
            <div className="pt-4 flex flex-wrap gap-3">
              <Link
                href="/custom-gifting"
                className="bg-white text-[#0a0a0a] hover:bg-[#f5f0e8] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
              >
                Request Custom Quote
              </Link>
              <Link
                href="/shop?category=corporate-gifting"
                className="border border-white/40 text-white hover:bg-white/10 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
              >
                Explore Corporate Hampers
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-4">
            <Link
              href="/products/custom-leather-journal-gift-set"
              className="group relative aspect-[3/4] overflow-hidden bg-black/20"
            >
              <img
                src="/images/shobdeal/corporate-gift-diary.jpg"
                alt="Monogrammed Leather Journal & Ribbon Box"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#d9b38c]">
                  Custom Branding
                </p>
                <p className="font-serif text-xl mt-0.5">
                  Monogrammed Journal Box
                </p>
              </div>
            </Link>

            <Link
              href="/products/executive-brand-gift-hamper"
              className="group relative aspect-[3/4] overflow-hidden bg-black/20 mt-6"
            >
              <img
                src="/images/curated/corporate-hamper.jpg"
                alt="Corporate Gift Box"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#d9b38c]">
                  Enterprise Ready
                </p>
                <p className="font-serif text-xl mt-0.5">
                  Executive Corporate Hamper
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Verified Client Moments */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-8 pt-16 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#173530]">
              100% Recommended · Dhaka &amp; Beyond
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#0a0a0a] mt-1">
              Trusted by Homes &amp; Corporate Teams
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#173530] bg-[#f5f0e8] px-4 py-2">
            <Award className="h-4 w-4" />
            24–72h Nationwide Courier Protection
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              quote:
                "Ordered the 4 Qul walnut set for our new apartment in Banani. The glass clarity and mitered wood finish look straight out of an interior design magazine.",
              author: "Tahmidul Islam",
              city: "Banani, Dhaka",
              item: "4 Qul Sacred Calligraphy Set",
            },
            {
              quote:
                "ShobDeal handled 60 branded corporate gift hampers with our embossed logo and ribbon packaging ahead of schedule. Every executive loved the leather diary.",
              author: "Sadia Karim",
              city: "Gulshan-2, Dhaka",
              item: "Executive Corporate Hamper",
            },
            {
              quote:
                "Gifted a customized Nikahnama frame to my sister. Having the price hidden and a handwritten calligraphy card made the unboxing unforgettable.",
              author: "Farhana Rahman",
              city: "Nasirabad, Chattogram",
              item: "Bespoke Nikahnama Heirloom Frame",
            },
          ].map((rev, i) => (
            <div
              key={i}
              className="border border-[#e6e4df] bg-[#faf9f7] p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 text-[#173530] mb-4">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="h-3.5 w-3.5 fill-current" />
                  ))}
                  <span className="ml-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5c5c58]">
                    Verified Buy
                  </span>
                </div>
                <p className="text-sm text-[#0a0a0a] leading-relaxed">
                  &ldquo;{rev.quote}&rdquo;
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#e6e4df]">
                <p className="text-xs font-semibold text-[#0a0a0a]">
                  {rev.author}
                </p>
                <p className="text-[11px] text-[#6d6b66] mt-0.5">
                  {rev.city} · {rev.item}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
