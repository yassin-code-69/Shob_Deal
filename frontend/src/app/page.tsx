"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { JOURNAL_ARTICLES } from "@/data/journal";
import { GIFTING_OCCASIONS } from "@/data/navigation";
import { ProductCard } from "@/components/ProductCard";
import type { Category, JournalArticle, Product } from "@/types";

const HOME_CATEGORY_DEFS = [
  {
    name: "Wedding",
    slug: "wedding",
    fallbackImage: "/images/curated/nikahnama-frame.jpg",
  },
  {
    name: "Islamic Gifts",
    slug: "islamic-gifts",
    fallbackImage: "/images/shobdeal/4-qul-collection.jpg",
  },
  {
    name: "Gift Hampers",
    slug: "gift-hampers",
    fallbackImage: "/images/curated/corporate-hamper.jpg",
  },
  {
    name: "Home Décor & Frames",
    slug: "home-decor-frames",
    fallbackImage: "/images/shobdeal/beyond-the-horizon.jpg",
  },
  {
    name: "Personalized Gifts",
    slug: "personalized-gifts",
    fallbackImage: "/images/shobdeal/custom-memory-frame.jpg",
  },
  {
    name: "Housewarming",
    slug: "housewarming",
    fallbackImage: "/images/shobdeal/gallery-trio.jpg",
  },
];

const UPCOMING_OCCASION_SLUGS = [
  "new-year",
  "ramadan",
  "eid",
  "pohela-boishakh",
];

function pickMixedProducts(items: Product[], limit: number): Product[] {
  const realItems = items.filter(
    (p) => p.title.trim().toLowerCase() !== "product name"
  );
  const pool = realItems.length >= limit ? realItems : items;
  if (pool.length <= limit) return pool;
  const byCat = new Map<string, Product[]>();
  for (const p of pool) {
    const bucket = byCat.get(p.categorySlug) || [];
    bucket.push(p);
    byCat.set(p.categorySlug, bucket);
  }
  const mixed: Product[] = [];
  const queues = Array.from(byCat.values());
  let round = 0;
  while (mixed.length < limit) {
    let added = false;
    for (const q of queues) {
      if (round < q.length) {
        mixed.push(q[round]);
        added = true;
        if (mixed.length >= limit) break;
      }
    }
    if (!added) break;
    round++;
  }
  return mixed;
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [journalArticles, setJournalArticles] = useState<JournalArticle[]>(
    JOURNAL_ARTICLES
  );
  const [loading, setLoading] = useState(true);

  const latestJournal = journalArticles[0] || JOURNAL_ARTICLES[0];
  const journalRightImage =
    latestJournal?.imageUrl === "/images/shobdeal/cover-gallery.jpg"
      ? "/images/shobdeal/gallery-trio.jpg"
      : "/images/shobdeal/cover-gallery.jpg";

  useEffect(() => {
    Promise.all([
      api.getProducts().catch(() => [] as Product[]),
      api.getCategories().catch(() => [] as Category[]),
      api.getJournal().catch(() => [] as JournalArticle[]),
    ])
      .then(([prods, cats, journals]) => {
        setProducts(prods);
        setCategories(cats);
        if (journals && journals.length > 0) {
          setJournalArticles(journals);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const visibleCategories = useMemo(() => {
    const childSlugsByParent = new Map<string, string[]>();
    for (const c of categories) {
      if (c.parentSlug) {
        const list = childSlugsByParent.get(c.parentSlug) || [];
        list.push(c.slug);
        childSlugsByParent.set(c.parentSlug, list);
      }
    }
    const catBySlug = new Map(categories.map((c) => [c.slug, c]));

    return HOME_CATEGORY_DEFS.map((def) => {
      const apiCat = catBySlug.get(def.slug);
      const relevantSlugs = new Set([
        def.slug,
        ...(childSlugsByParent.get(def.slug) || []),
      ]);
      const count = products.filter(
        (p) =>
          relevantSlugs.has(p.categorySlug) ||
          (p.subcategorySlug ? relevantSlugs.has(p.subcategorySlug) : false)
      ).length;
      return {
        name: def.name,
        slug: def.slug,
        image: apiCat?.imageUrl || def.fallbackImage,
        count,
      };
    }).filter((c) => loading || c.count > 0);
  }, [products, categories, loading]);

  const bestSellers = useMemo(() => pickMixedProducts(products, 8), [products]);

  const upcomingOccasions = useMemo(
    () =>
      UPCOMING_OCCASION_SLUGS.map((slug) =>
        GIFTING_OCCASIONS.find((o) => o.slug === slug)
      ).filter((o): o is NonNullable<typeof o> => Boolean(o)),
    []
  );

  return (
    <div className="bg-[#F2EEE6] text-[#242321]">
      {/* 01. HERO BANNER */}
      <section className="relative w-full min-h-[78vh] sm:min-h-[86vh] flex items-end overflow-hidden bg-[#242321]">
        <img
          src="/images/shobdeal/cover-gallery.jpg"
          alt="ShobDeal Curated Gifts and Wall Frames"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#242321]/70 via-[#242321]/30 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#242321]/85 via-[#242321]/25 to-transparent pointer-events-none" />

        <div className="relative z-10 mx-auto max-w-2xl px-6 pb-14 sm:pb-20 text-center text-[#F2EEE6]">
          <span className="inline-block bg-[#643940] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F2EEE6] mb-4">
            ShobDeal Dhaka
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal leading-[1.08]">
            Gifts for Every Occasion
          </h1>
          <p className="mt-4 text-sm sm:text-[15px] text-[#F2EEE6]/85 max-w-xl mx-auto leading-relaxed font-light">
            Handcrafted wooden glass wall frames, sacred Islamic calligraphy, and
            curated gift hampers delivered across Bangladesh.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center">
            <Link
              href="/shop"
              className="bg-[#29453F] hover:bg-[#1e3530] text-[#F2EEE6] px-11 sm:px-14 py-4 text-[13px] font-semibold uppercase tracking-[0.2em] transition-colors"
            >
              Shop Now
            </Link>
          </div>
        </div>
      </section>

      {/* 02. SHOP BY CATEGORY — 6 Clickable Boxes (hides empty categories) */}
      {visibleCategories.length > 0 && (
        <section className="w-full px-4 sm:px-8 lg:px-10 pt-14 pb-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif text-2xl sm:text-3xl font-normal tracking-tight text-[#242321]">
              Shop by Category
            </h2>
            <Link
              href="/shop"
              className="text-xs font-medium underline underline-offset-4 text-[#29453F] hover:text-[#242321]"
            >
              Browse All
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
            {visibleCategories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/shop?category=${cat.slug}`}
                className="group block bg-[#EAE4D8] border border-[#242321]/10 overflow-hidden"
              >
                <div className="aspect-square w-full overflow-hidden">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-3 sm:p-3.5">
                  <h3 className="text-[13px] sm:text-[14px] font-medium text-[#242321] group-hover:text-[#29453F] transition-colors">
                    {cat.name}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 03. BEST SELLERS — 8 Mixed Real Products with Price & Add to Cart */}
      <section className="w-full px-4 sm:px-8 lg:px-10 py-14 border-t border-[#242321]/12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#643940] font-semibold">
              Curated Favorites
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#242321] mt-1">
              Best Sellers
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 border border-[#242321]/30 hover:border-[#29453F] hover:bg-[#29453F] hover:text-[#F2EEE6] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#242321] transition-colors"
          >
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="space-y-3">
                <div className="aspect-[4/5] bg-[#EAE4D8] animate-pulse" />
                <div className="h-4 w-3/4 bg-[#EAE4D8] animate-pulse" />
                <div className="h-8 w-full bg-[#EAE4D8] animate-pulse" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
            {bestSellers.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                index={idx}
                showAddToCart
              />
            ))}
          </div>
        )}
      </section>

      {/* 04. OCCASIONS — 4 Upcoming Occasions from /occasions */}
      <section className="w-full px-4 sm:px-8 lg:px-10 py-14 border-t border-[#242321]/12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#29453F] font-semibold">
              Seasonal &amp; Milestone Gifting
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#242321] mt-1">
              Occasions
            </h2>
          </div>
          <Link
            href="/occasions"
            className="inline-flex items-center gap-1.5 border border-[#242321]/30 hover:border-[#29453F] hover:bg-[#29453F] hover:text-[#F2EEE6] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#242321] transition-colors"
          >
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {upcomingOccasions.map((occ) => (
            <Link
              key={occ.slug}
              href={occ.href}
              className="group bg-[#EAE4D8] border border-[#242321]/12 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={occ.imageUrl}
                    alt={occ.name}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 sm:p-5">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#643940] font-semibold line-clamp-1">
                    {occ.seasonNote}
                  </p>
                  <h3 className="font-serif text-lg sm:text-xl text-[#242321] mt-1 group-hover:text-[#29453F]">
                    {occ.name}
                  </h3>
                </div>
              </div>
              <div className="px-4 sm:px-5 pb-4 sm:pb-5">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#29453F] group-hover:underline">
                  Explore <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 05. CORPORATE GIFTING — Current Box */}
      <section className="w-full px-4 sm:px-8 lg:px-10 pt-6 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 bg-[#EAE4D8] border border-[#242321]/12 items-center">
          <div className="p-8 sm:p-14 lg:p-16 max-w-xl mx-auto lg:mx-0">
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#643940] font-semibold">
              Corporate Gifting
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#242321] mt-2 leading-tight">
              Bespoke Corporate Gift Box &amp; Executive Suites
            </h2>
            <p className="mt-4 text-sm text-[#57544f] leading-relaxed">
              Curated corporate gift boxes with monogrammed leather journals,
              framed keepsakes, custom brand packaging, and satin ribbon
              wrapping—crafted in Dhaka for clients and teams across Bangladesh.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/corporate"
                className="bg-[#29453F] hover:bg-[#1e3530] text-[#F2EEE6] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
              >
                Explore Corporate Gifting
              </Link>
              <Link
                href="/corporate"
                className="border border-[#242321]/35 hover:border-[#242321] text-[#242321] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
              >
                Request a Quote
              </Link>
            </div>
          </div>

          <Link
            href="/corporate"
            className="group block aspect-square lg:aspect-[5/4] w-full overflow-hidden"
          >
            <img
              src="/images/curated/corporate-hamper.jpg"
              alt="ShobDeal Corporate Gift Box"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </Link>
        </div>
      </section>

      {/* 06. BUILD YOUR OWN — Same Box Style */}
      <section className="w-full px-4 sm:px-8 lg:px-10 pt-2 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 bg-[#EAE4D8] border border-[#242321]/12 items-center">
          <div className="p-8 sm:p-14 lg:p-16 max-w-xl mx-auto lg:mx-0">
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#643940] font-semibold">
              Build Your Own
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#242321] mt-2 leading-tight">
              Create Your Own Gift
            </h2>
            <p className="mt-4 text-sm text-[#57544f] leading-relaxed">
              Choose your pieces and put together a gift in your own way.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/build-your-own"
                className="bg-[#29453F] hover:bg-[#1e3530] text-[#F2EEE6] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
              >
                Start Building
              </Link>
            </div>
          </div>

          <Link
            href="/build-your-own"
            className="group block aspect-square lg:aspect-[5/4] w-full overflow-hidden"
          >
            <img
              src="/images/shobdeal/corporate-gift-diary.jpg"
              alt="Create Your Own Gift"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </Link>
        </div>
      </section>

      {/* 07. THE JOURNAL FEATURE SPLIT — Soho Home Editorial Showcase */}
      {latestJournal && (
        <section className="w-full pt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* Left Colored Panel */}
            <div className="bg-[#643940] text-[#F2EEE6] px-6 sm:px-12 lg:px-16 py-12 sm:py-16 flex flex-col justify-center">
              <div className="max-w-lg mx-auto lg:mx-0 w-full">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#F2EEE6]/75 mb-2">
                  The Journal · {latestJournal.date}
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-normal leading-tight text-[#F2EEE6] mb-6">
                  {latestJournal.title}
                </h2>

                <Link
                  href={`/journal/${latestJournal.slug}`}
                  className="group block aspect-[16/10] w-full overflow-hidden bg-[#242321] mb-6"
                >
                  <img
                    src={latestJournal.imageUrl}
                    alt={latestJournal.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </Link>

                <p className="text-xs sm:text-sm text-[#F2EEE6]/85 leading-relaxed mb-5">
                  {latestJournal.excerpt}
                </p>

                <Link
                  href={`/journal/${latestJournal.slug}`}
                  className="inline-block text-xs font-medium text-[#F2EEE6] underline underline-offset-8 hover:text-white transition-colors"
                >
                  Read the Story
                </Link>
              </div>
            </div>

            {/* Right Full-Bleed Lifestyle Image */}
            <Link
              href={`/journal/${latestJournal.slug}`}
              className="group relative block min-h-[380px] lg:min-h-full w-full overflow-hidden bg-[#242321]"
            >
              <img
                src={journalRightImage}
                alt="ShobDeal Editorial Living"
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-[1.03]"
              />
            </Link>
          </div>

          <div className="w-full border-y border-[#242321]/12 bg-[#EAE4D8]/65 px-4 sm:px-8 lg:px-10 py-3.5">
            <Link
              href="/journal"
              className="text-xs text-[#242321] hover:text-[#29453F] underline underline-offset-4 transition-colors"
            >
              Discover more in The Journal
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
