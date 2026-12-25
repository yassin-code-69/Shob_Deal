"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/types";

const CATEGORY_STRIP = [
  {
    label: "Home Décor",
    href: "/shop?segment=home-decor",
    image: "/images/shobdeal/cover-gallery.jpg",
  },
  {
    label: "Islamic Calligraphy",
    href: "/shop?category=islamic-calligraphy",
    image: "/images/shobdeal/4-qul-collection.jpg",
  },
  {
    label: "Gift Hampers",
    href: "/shop?segment=gift-hampers",
    image: "/images/curated/corporate-hamper.jpg",
  },
  {
    label: "Nikah & Keepsakes",
    href: "/shop?category=nikahnama-memory",
    image: "/images/curated/nikahnama-frame.jpg",
  },
  {
    label: "Gallery Sets",
    href: "/shop?category=gallery-sets",
    image: "/images/shobdeal/gallery-trio.jpg",
  },
  {
    label: "Build Your Own",
    href: "/build-your-own",
    image: "/images/shobdeal/corporate-gift-diary.jpg",
  },
];

const PROMO_TILES = [
  {
    eyebrow: "Wedding & Milestones",
    title: "Nikahnama & Heirloom Frames",
    href: "/products/bespoke-nikahnama-heirloom-frame",
    image: "/images/curated/nikahnama-frame.jpg",
  },
  {
    eyebrow: "Seasonal Collections",
    title: "Festive & Occasion Gifting",
    href: "/occasions",
    image: "/images/curated/corporate-hamper.jpg",
  },
  {
    eyebrow: "Bespoke Corporate",
    title: "Executive Gift Suites",
    href: "/corporate",
    image: "/images/shobdeal/corporate-gift-diary.jpg",
  },
  {
    eyebrow: "Contemporary Art",
    title: "Stories of the Soul",
    href: "/products/stories-of-the-soul-abstract-frame",
    image: "/images/curated/stories-of-soul.jpg",
  },
];

const SHOP_THE_SETUP_BLOCKS = [
  {
    title: "The Living Room Gallery Wall",
    subtitle: "10-Piece Coordinated Hardwood Suite",
    image: "/images/shobdeal/cover-gallery.jpg",
    href: "/products/signature-ten-piece-gallery-wall",
  },
  {
    title: "The Quiet Prayer Corner",
    subtitle: "4 Qul & Surah Al-Kahf Calligraphy",
    image: "/images/curated/islamic-calligraphy.jpg",
    href: "/products/4-qul-sacred-calligraphy-set",
  },
  {
    title: "The Console Triptych",
    subtitle: "Artisan 3-Frame Landscape Trio",
    image: "/images/shobdeal/gallery-trio.jpg",
    href: "/products/artisan-living-room-gallery-trio",
  },
  {
    title: "The Executive Desk Gift",
    subtitle: "Debossed Journal & Rigid Box",
    image: "/images/curated/corporate-hamper.jpg",
    href: "/products/executive-brand-gift-hamper",
  },
  {
    title: "The Coastal Study",
    subtitle: "Beyond the Horizon Seascape",
    image: "/images/shobdeal/beyond-the-horizon.jpg",
    href: "/products/beyond-the-horizon-coastal-frame",
  },
];

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [catPaused, setCatPaused] = useState(false);
  const catTrackRef = useRef<HTMLDivElement>(null);
  const arrTrackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api
      .getProducts()
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (catPaused) return;
    const timer = setInterval(() => {
      const el = catTrackRef.current;
      if (!el) return;
      const third = el.scrollWidth / 3;
      if (el.scrollLeft >= third * 2 - 10) {
        el.scrollTo({ left: el.scrollLeft - third, behavior: "auto" });
      }
      el.scrollBy({ left: 201, behavior: "smooth" });
    }, 2600);
    return () => clearInterval(timer);
  }, [catPaused]);

  const scrollTrack = (
    ref: React.RefObject<HTMLDivElement | null>,
    dir: "left" | "right",
    step = 360
  ) => {
    if (!ref.current) return;
    ref.current.scrollBy({
      left: dir === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  return (
    <div className="bg-[#F2EEE6] text-[#242321]">
      {/* 01. HERO BANNER — Full-bleed Soho Home editorial campaign */}
      <section className="relative w-full min-h-[82vh] sm:min-h-[88vh] flex items-end overflow-hidden bg-[#242321]">
        <img
          src="/images/shobdeal/cover-gallery.jpg"
          alt="ShobDeal Curated Living Room Gallery"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#242321]/70 via-[#242321]/30 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#242321]/85 via-[#242321]/25 to-transparent pointer-events-none" />

        <div className="relative z-10 mx-auto max-w-2xl px-6 pb-14 sm:pb-20 text-center text-[#F2EEE6]">
          <span className="inline-block bg-[#643940] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F2EEE6] mb-4">
            Seasonal Living &amp; Gifting
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal leading-[1.08]">
            Spaces Shaped with Quiet Craft &amp; Meaning
          </h1>
          <p className="mt-4 text-sm sm:text-[15px] text-[#F2EEE6]/85 max-w-xl mx-auto leading-relaxed font-light">
            Solid wooden glass wall frames, sacred Islamic calligraphy, and
            thoughtful gift hampers delivered across Bangladesh.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/shop"
              className="bg-[#29453F] hover:bg-[#1e3530] text-[#F2EEE6] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
            >
              Shop Now
            </Link>
            <Link
              href="/corporate"
              className="border border-[#F2EEE6]/60 hover:bg-[#F2EEE6] hover:text-[#242321] text-[#F2EEE6] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
            >
              Corporate Gifting
            </Link>
          </div>
        </div>
      </section>

      {/* 02. CATEGORIES STRIP — Compact auto-sliding 1:1 square carousel */}
      <section
        onMouseEnter={() => setCatPaused(true)}
        onMouseLeave={() => setCatPaused(false)}
        onTouchStart={() => setCatPaused(true)}
        onTouchEnd={() => setCatPaused(false)}
        className="w-full px-4 sm:px-8 lg:px-10 pt-14 pb-8"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg sm:text-xl font-normal tracking-tight text-[#242321]">
            Categories
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollTrack(catTrackRef, "left", 201)}
              aria-label="Scroll categories left"
              className="h-8 w-8 border border-[#242321]/20 hover:border-[#29453F] flex items-center justify-center text-[#242321] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(catTrackRef, "right", 201)}
              aria-label="Scroll categories right"
              className="h-8 w-8 border border-[#242321]/20 hover:border-[#29453F] flex items-center justify-center text-[#242321] cursor-pointer"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div
          ref={catTrackRef}
          className="flex gap-4 overflow-x-auto pb-2 snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {[...CATEGORY_STRIP, ...CATEGORY_STRIP, ...CATEGORY_STRIP].map((cat, idx) => (
            <Link
              key={`${cat.label}-${idx}`}
              href={cat.href}
              className="group shrink-0 w-[155px] sm:w-[185px] snap-start"
            >
              <div className="aspect-square w-full overflow-hidden bg-[#EAE4D8]">
                <img
                  src={cat.image}
                  alt={cat.label}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <h3 className="mt-2.5 text-[14px] font-normal text-[#242321] group-hover:text-[#29453F] transition-colors">
                {cat.label}
              </h3>
            </Link>
          ))}
        </div>
      </section>

      {/* 03. SINGLE-CATEGORY SPOTLIGHT BANNER */}
      <section className="w-full px-4 sm:px-8 lg:px-10 py-8">
        <div className="relative w-full min-h-[420px] sm:min-h-[540px] lg:min-h-[600px] overflow-hidden bg-[#29453F] flex items-end group">
          <img
            src="/images/shobdeal/4-qul-collection.jpg"
            alt="4 Qul Sacred Calligraphy Collection"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#242321]/85 via-[#242321]/25 to-transparent" />
          <div className="relative z-10 mx-auto max-w-xl px-6 pb-12 sm:pb-16 text-center text-[#F2EEE6]">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#F2EEE6]/80 mb-2">
              Sacred Calligraphy Spotlight
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-normal">
              The 4 Qul Archival Suite
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-[#F2EEE6]/85">
              Four matched timber frames sealed behind crystal-clear glass.
            </p>
            <Link
              href="/products/4-qul-sacred-calligraphy-set"
              className="mt-5 inline-block text-xs font-semibold uppercase tracking-[0.18em] text-[#F2EEE6] underline underline-offset-8 hover:text-white"
            >
              Shop the Collection
            </Link>
          </div>
        </div>
      </section>

      {/* 04. PROMOTIONAL TILE GRID */}
      <section className="w-full px-4 sm:px-8 lg:px-10 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PROMO_TILES.map((tile) => (
            <Link
              key={tile.title}
              href={tile.href}
              className="group block bg-[#EAE4D8] border border-[#242321]/10 overflow-hidden"
            >
              <div className="aspect-[4/5] w-full overflow-hidden">
                <img
                  src={tile.image}
                  alt={tile.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#643940] font-semibold">
                  {tile.eyebrow}
                </p>
                <h3 className="font-serif text-xl text-[#242321] mt-1 group-hover:text-[#29453F]">
                  {tile.title}
                </h3>
                <span className="mt-2 inline-block text-xs font-medium underline underline-offset-4 text-[#29453F]">
                  Explore
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 05. SHOP THE SETUP — 5 BLOCKS (Soho Home staggered 2 + 3 gallery) */}
      <section className="w-full px-4 sm:px-8 lg:px-10 py-14 border-t border-[#242321]/12">
        <div className="mx-auto max-w-xl text-center mb-12">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#29453F] font-semibold">
            Curated Living
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#242321] mt-2">
            Shop the Setup
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-[#57544f]">
            Five complete room and desk pairings styled with ShobDeal frames and
            keepsake boxes.
          </p>
        </div>

        {/* Row 1: 2 Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-6">
          <Link
            href={SHOP_THE_SETUP_BLOCKS[0].href}
            className="md:col-span-7 group block"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#EAE4D8]">
              <img
                src={SHOP_THE_SETUP_BLOCKS[0].image}
                alt={SHOP_THE_SETUP_BLOCKS[0].title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-4">
              <div>
                <h3 className="font-serif text-xl text-[#242321]">
                  {SHOP_THE_SETUP_BLOCKS[0].title}
                </h3>
                <p className="text-xs text-[#57544f]">
                  {SHOP_THE_SETUP_BLOCKS[0].subtitle}
                </p>
              </div>
              <span className="text-xs font-medium underline underline-offset-4 text-[#29453F] shrink-0">
                Shop Now
              </span>
            </div>
          </Link>

          <Link
            href={SHOP_THE_SETUP_BLOCKS[1].href}
            className="md:col-span-5 group block md:mt-10"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#EAE4D8]">
              <img
                src={SHOP_THE_SETUP_BLOCKS[1].image}
                alt={SHOP_THE_SETUP_BLOCKS[1].title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-4">
              <div>
                <h3 className="font-serif text-xl text-[#242321]">
                  {SHOP_THE_SETUP_BLOCKS[1].title}
                </h3>
                <p className="text-xs text-[#57544f]">
                  {SHOP_THE_SETUP_BLOCKS[1].subtitle}
                </p>
              </div>
              <span className="text-xs font-medium underline underline-offset-4 text-[#29453F] shrink-0">
                Shop Now
              </span>
            </div>
          </Link>
        </div>

        {/* Row 2: 3 Staggered Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <Link
            href={SHOP_THE_SETUP_BLOCKS[2].href}
            className="md:col-span-4 group block"
          >
            <div className="aspect-square w-full overflow-hidden bg-[#EAE4D8]">
              <img
                src={SHOP_THE_SETUP_BLOCKS[2].image}
                alt={SHOP_THE_SETUP_BLOCKS[2].title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-3">
              <div>
                <h3 className="font-serif text-lg text-[#242321]">
                  {SHOP_THE_SETUP_BLOCKS[2].title}
                </h3>
                <p className="text-xs text-[#57544f]">
                  {SHOP_THE_SETUP_BLOCKS[2].subtitle}
                </p>
              </div>
              <span className="text-xs font-medium underline underline-offset-4 text-[#29453F] shrink-0">
                Shop Now
              </span>
            </div>
          </Link>

          <Link
            href={SHOP_THE_SETUP_BLOCKS[3].href}
            className="md:col-span-5 group block md:mt-6"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#EAE4D8]">
              <img
                src={SHOP_THE_SETUP_BLOCKS[3].image}
                alt={SHOP_THE_SETUP_BLOCKS[3].title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-3">
              <div>
                <h3 className="font-serif text-lg text-[#242321]">
                  {SHOP_THE_SETUP_BLOCKS[3].title}
                </h3>
                <p className="text-xs text-[#57544f]">
                  {SHOP_THE_SETUP_BLOCKS[3].subtitle}
                </p>
              </div>
              <span className="text-xs font-medium underline underline-offset-4 text-[#29453F] shrink-0">
                Shop Now
              </span>
            </div>
          </Link>

          <Link
            href={SHOP_THE_SETUP_BLOCKS[4].href}
            className="md:col-span-3 group block"
          >
            <div className="aspect-[4/5] w-full overflow-hidden bg-[#EAE4D8]">
              <img
                src={SHOP_THE_SETUP_BLOCKS[4].image}
                alt={SHOP_THE_SETUP_BLOCKS[4].title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-3">
              <div>
                <h3 className="font-serif text-lg text-[#242321]">
                  {SHOP_THE_SETUP_BLOCKS[4].title}
                </h3>
                <p className="text-xs text-[#57544f]">
                  {SHOP_THE_SETUP_BLOCKS[4].subtitle}
                </p>
              </div>
              <span className="text-xs font-medium underline underline-offset-4 text-[#29453F] shrink-0">
                Shop Now
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* 06. NEW ARRIVALS CAROUSEL */}
      <section className="w-full px-4 sm:px-8 lg:px-10 py-14 border-t border-[#242321]/12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg sm:text-xl font-normal text-[#242321]">
              New Arrivals
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/shop?sort=newest"
              className="text-xs font-medium underline underline-offset-4 text-[#29453F] mr-2"
            >
              View All
            </Link>
            <button
              type="button"
              onClick={() => scrollTrack(arrTrackRef, "left")}
              aria-label="Previous arrivals"
              className="h-9 w-9 border border-[#242321]/20 hover:border-[#29453F] flex items-center justify-center cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(arrTrackRef, "right")}
              aria-label="Next arrivals"
              className="h-9 w-9 border border-[#242321]/20 hover:border-[#29453F] flex items-center justify-center cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="space-y-3">
                <div className="aspect-[4/5] bg-[#EAE4D8] animate-pulse" />
                <div className="h-4 w-3/4 bg-[#EAE4D8] animate-pulse" />
              </div>
            ))}
          </div>
        ) : (
          <div
            ref={arrTrackRef}
            className="flex gap-5 overflow-x-auto pb-4 snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {products.map((product, idx) => (
              <div
                key={product.id}
                className="shrink-0 w-[235px] sm:w-[290px] snap-start"
              >
                <ProductCard product={product} index={idx} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 07. EDITORIAL CTA BANNERS — 2 BLOCKS (Linking to The Journal) */}
      <section className="w-full px-4 sm:px-8 lg:px-10 py-14 border-t border-[#242321]/12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link href="/journal/frame-buying-guide" className="group block">
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#EAE4D8]">
              <img
                src="/images/shobdeal/gallery-trio.jpg"
                alt="Frame Buying Guide"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <p className="mt-4 text-[11px] uppercase tracking-[0.18em] text-[#643940] font-semibold">
              The Journal
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#242321] mt-1 group-hover:text-[#29453F]">
              Frame Buying Guide: Wood Finishes &amp; Proportions
            </h2>
            <span className="mt-2 inline-block text-xs underline underline-offset-4 text-[#29453F]">
              Read the Guide
            </span>
          </Link>

          <Link href="/journal/gift-presentation-guide" className="group block">
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#EAE4D8]">
              <img
                src="/images/shobdeal/corporate-gift-diary.jpg"
                alt="Gift Presentation Guide"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <p className="mt-4 text-[11px] uppercase tracking-[0.18em] text-[#643940] font-semibold">
              The Journal
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#242321] mt-1 group-hover:text-[#29453F]">
              The Art of Presentation: Ribbons &amp; Keepsake Boxes
            </h2>
            <span className="mt-2 inline-block text-xs underline underline-offset-4 text-[#29453F]">
              Read the Story
            </span>
          </Link>
        </div>
      </section>

      {/* 08. SHOBDEAL CUSTOM PROMOTION — Build Your Own Experience */}
      <section className="w-full px-4 sm:px-8 lg:px-10 pt-6 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 bg-[#EAE4D8] border border-[#242321]/12 items-center">
          <div className="p-8 sm:p-14 lg:p-16 max-w-xl mx-auto lg:mx-0">
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#643940] font-semibold">
              Build Your Own
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#242321] mt-2 leading-tight">
              Curate a Custom Gift Box or Chocolate Assortment
            </h2>
            <p className="mt-4 text-sm text-[#57544f] leading-relaxed">
              Select your keepsake box finish, choose personalized contents or
              framed art, add satin ribbon wrapping, and include a handwritten
              message card—tailored by you, packed in Dhaka.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/build-your-own"
                className="bg-[#29453F] hover:bg-[#1e3530] text-[#F2EEE6] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
              >
                Start Building
              </Link>
              <Link
                href="/build-your-own?tab=gift-cards"
                className="border border-[#242321]/35 hover:border-[#242321] text-[#242321] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
              >
                Shop Gift Cards
              </Link>
            </div>
          </div>

          <div className="aspect-square lg:aspect-[5/4] w-full overflow-hidden">
            <img
              src="/images/curated/corporate-hamper.jpg"
              alt="Build Your Own Gift Box"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
