"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { api } from "@/lib/api";
import { SHOP_SEGMENTS } from "@/data/navigation";
import { ProductCard } from "@/components/ProductCard";
import type { Category, Product } from "@/types";

const SEGMENT_TO_CATEGORY_SLUGS: Record<string, string[]> = {
  "new-in": [],
  "home-decor": [
    "islamic-gifts",
    "home-decor-frames",
    "wedding",
    "personalized-gifts",
    "housewarming",
    "wooden-engraved",
    "islamic-calligraphy",
    "wall-art-frames",
    "nikahnama-memory",
    "gallery-sets",
  ],
  "gift-hampers": ["gift-hampers", "personalized-gifts", "nikahnama-memory"],
  "wooden-engraved": ["wooden-engraved", "gift-hampers", "personalized-gifts"],
  chocolates: [
    "chocolates",
    "flower-collection",
    "flower-bouquets",
    "mixed-flower-bouquets",
    "floral-arrangements",
    "preserved-flowers",
    "chocolates-blooms",
  ],
  pantry: ["pantry"],
  books: ["books"],
  sale: [],
};

const LEGACY_CATEGORY_ALIASES: Record<string, string[]> = {
  "islamic-calligraphy": ["islamic-calligraphy", "islamic-gifts"],
  "wall-art-frames": ["wall-art-frames", "home-decor-frames"],
  "nikahnama-memory": ["nikahnama-memory", "wedding", "personalized-gifts"],
  "gallery-sets": ["gallery-sets", "housewarming", "home-decor-frames"],
  "corporate-gifting": ["corporate-gifting", "gift-hampers"],
  "chocolates-blooms": ["chocolates", "flower-collection"],
  flowers: ["flower-collection", "flowers"],
};

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialCat = searchParams.get("category") || "all";
  const initialSeg = searchParams.get("segment") || "";
  const initialSub = searchParams.get("sub") || "";
  const initialSearch = searchParams.get("search") || "";
  const initialSale = searchParams.get("sale") === "true";
  const initialSort = searchParams.get("sort") || "featured";

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedSeg, setSelectedSeg] = useState(initialSeg);
  const [selectedCat, setSelectedCat] = useState(initialCat);
  const [selectedSub, setSelectedSub] = useState(initialSub);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [sortBy, setSortBy] = useState(initialSort);
  const [onlySale, setOnlySale] = useState(initialSale);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSelectedCat(searchParams.get("category") || "all");
    setSelectedSeg(searchParams.get("segment") || "");
    setSelectedSub(searchParams.get("sub") || "");
    setSearchTerm(searchParams.get("search") || "");
    setOnlySale(searchParams.get("sale") === "true");
    setSortBy(searchParams.get("sort") || "featured");
  }, [searchParams]);

  useEffect(() => {
    api.getCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const aliasSlugs = LEGACY_CATEGORY_ALIASES[selectedCat];
    api
      .getProducts({
        category:
          selectedCat !== "all" && !aliasSlugs ? selectedCat : undefined,
        sub: selectedSub || undefined,
        search: searchTerm,
        sale: onlySale,
        sort: sortBy,
      })
      .then((res) => {
        let filtered = res;
        if (aliasSlugs && !selectedSub) {
          filtered = filtered.filter((p) =>
            aliasSlugs.includes(p.categorySlug)
          );
        } else if (selectedSeg && selectedCat === "all" && !selectedSub) {
          const allowed = SEGMENT_TO_CATEGORY_SLUGS[selectedSeg];
          if (selectedSeg === "new-in") {
            filtered = res;
          } else if (allowed && allowed.length > 0) {
            filtered = filtered.filter((p) =>
              allowed.includes(p.categorySlug)
            );
          } else if (allowed && allowed.length === 0) {
            filtered = [];
          }
        }
        setProducts(filtered);
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [selectedCat, selectedSeg, selectedSub, searchTerm, sortBy, onlySale]);

  const activeSegment = SHOP_SEGMENTS.find((s) => s.id === selectedSeg);
  const activeSubcategory = categories.find((c) => c.slug === selectedSub);
  const activeCategoryObj = categories.find((c) => c.slug === selectedCat);
  const pageTitle =
    activeSubcategory?.name ||
    activeSegment?.label ||
    (selectedSeg === "wooden-engraved"
      ? "Wooden Engraved"
      : onlySale
      ? "Seasonal Sale"
      : selectedCat === "all"
      ? "All Collections"
      : activeCategoryObj?.name || "Collection");

  const pageDescription =
    activeSubcategory?.description ||
    activeSegment?.tagline ||
    (selectedSeg === "wooden-engraved"
      ? "Custom engraved wooden frames, keepsakes & monogrammed pieces crafted in Dhaka."
      : "") ||
    activeCategoryObj?.description ||
    "Handcrafted wooden glass frames, Islamic calligraphy, and curated gift hampers made in Dhaka.";

  const handleSegmentSelect = (segId: string) => {
    setSelectedSeg(segId);
    setSelectedCat("all");
    setSelectedSub("");
    if (segId === "build-your-own") {
      router.push("/build-your-own");
      return;
    }
    const params = new URLSearchParams();
    if (segId) params.set("segment", segId);
    if (segId === "sale") {
      setOnlySale(true);
      params.set("sale", "true");
    } else {
      setOnlySale(false);
    }
    router.replace(params.toString() ? `/shop?${params.toString()}` : "/shop", {
      scroll: false,
    });
  };

  return (
    <div className="w-full px-4 sm:px-8 lg:px-10 py-12 text-[#242321]">
      {/* Header */}
      <div className="border-b border-[#242321]/14 pb-8 mb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#29453F]">
          ShobDeal Catalogue
        </p>
        <div className="mt-2 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h1 className="font-serif text-4xl sm:text-5xl text-[#242321]">
            {pageTitle}
          </h1>
          <p className="text-xs text-[#57544f] max-w-md leading-relaxed">
            {pageDescription}
          </p>
        </div>
      </div>

      {selectedSub && (
        <div className="mb-6 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#57544f]">Active filter:</span>
          <button
            type="button"
            onClick={() => {
              setSelectedSub("");
              const params = new URLSearchParams();
              if (selectedSeg) params.set("segment", selectedSeg);
              if (selectedCat !== "all") params.set("category", selectedCat);
              if (onlySale) params.set("sale", "true");
              router.replace(
                params.toString() ? `/shop?${params.toString()}` : "/shop",
                { scroll: false }
              );
            }}
            className="inline-flex items-center gap-1.5 bg-[#EAE4D8] px-3 py-1 text-[11px] font-medium text-[#242321] hover:bg-[#29453F] hover:text-[#F2EEE6] transition-colors cursor-pointer"
          >
            <span>{activeSubcategory?.name || selectedSub}</span>
            <span aria-hidden="true">×</span>
          </button>
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        {/* Segment Filter Pills (Matches Final 8 Shop Segments) */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleSegmentSelect("")}
            className={`px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
              !selectedSeg && selectedCat === "all" && !onlySale
                ? "bg-[#29453F] text-[#F2EEE6]"
                : "bg-[#EAE4D8] text-[#242321] hover:bg-[#29453F]/15"
            }`}
          >
            All
          </button>
          {SHOP_SEGMENTS.map((seg) => {
            const active = selectedSeg === seg.id;
            return (
              <button
                key={seg.id}
                type="button"
                onClick={() => handleSegmentSelect(seg.id)}
                className={`px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  active
                    ? "bg-[#29453F] text-[#F2EEE6]"
                    : "bg-[#EAE4D8] text-[#242321] hover:bg-[#29453F]/15"
                }`}
              >
                {seg.label}
              </button>
            );
          })}
        </div>

        {/* Search, Sale Toggle & Sort */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="h-4 w-4 text-[#57544f] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search catalogue..."
              className="w-full sm:w-56 border border-[#242321]/20 bg-white pl-9 pr-3 py-2 text-xs text-[#242321] focus:border-[#29453F] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlySale(!onlySale)}
            className={`inline-flex items-center gap-1.5 border px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] cursor-pointer transition-colors ${
              onlySale
                ? "border-[#643940] bg-[#643940] text-[#F2EEE6]"
                : "border-[#242321]/20 bg-white text-[#242321] hover:border-[#242321]"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Sale
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-[#242321]/20 bg-white px-3 py-2 text-xs text-[#242321] focus:border-[#29453F] focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="space-y-3">
              <div className="aspect-[4/5] bg-[#EAE4D8] animate-pulse" />
              <div className="h-4 w-3/4 bg-[#EAE4D8] animate-pulse" />
              <div className="h-3 w-1/2 bg-[#EAE4D8] animate-pulse" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="border border-[#242321]/14 bg-[#EAE4D8]/60 py-16 px-6 text-center max-w-2xl mx-auto">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#643940] font-semibold">
            {pageTitle}
          </p>
          <h2 className="font-serif text-3xl text-[#242321] mt-2">
            No Published Editions in This Collection Yet
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-[#57544f] leading-relaxed">
            Our {pageTitle} line is being prepared with our Dhaka makers. You
            can customize a bespoke box via Build Your Own or submit a corporate
            request in the meantime.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/build-your-own"
              className="bg-[#29453F] text-[#F2EEE6] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em]"
            >
              Build Your Own Box
            </Link>
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setOnlySale(false);
                handleSegmentSelect("");
              }}
              className="border border-[#242321]/30 text-[#242321] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
            >
              View All Active Products
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
          {products.map((product, idx) => (
            <ProductCard key={product.id} product={product} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full px-4 sm:px-8 lg:px-10 py-20 text-xs text-[#57544f]">
          Loading catalogue...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
