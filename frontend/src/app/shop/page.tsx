"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { api } from "@/lib/api";
import {
  HEADER_FILTER_TABS,
  filterProductsByHeaderTab,
} from "@/data/navigation";
import { ProductCard } from "@/components/ProductCard";
import type { Category, Product } from "@/types";

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialCat = searchParams.get("category") || "all";
  const initialSearch = searchParams.get("search") || "";

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCat, setSelectedCat] = useState(initialCat);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [sortBy, setSortBy] = useState("featured");
  const [onlySale, setOnlySale] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSelectedCat(searchParams.get("category") || "all");
    setSearchTerm(searchParams.get("search") || "");
  }, [searchParams]);

  useEffect(() => {
    api.getCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const isHeaderTab = HEADER_FILTER_TABS.some((t) => t.id === selectedCat);
    api
      .getProducts({
        category: isHeaderTab ? "all" : selectedCat,
        search: searchTerm,
        sale: onlySale,
        sort: sortBy,
      })
      .then((res) =>
        setProducts(
          isHeaderTab ? filterProductsByHeaderTab(res, selectedCat) : res
        )
      )
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [selectedCat, searchTerm, sortBy, onlySale]);

  const handleCatChange = (slug: string) => {
    setSelectedCat(slug);
    const params = new URLSearchParams();
    if (slug !== "all") params.set("category", slug);
    if (searchTerm) params.set("search", searchTerm);
    const qs = params.toString();
    router.replace(qs ? `/shop?${qs}` : "/shop", { scroll: false });
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-10">
      {/* Header */}
      <div className="border-b border-[#e6e4df] pb-8 mb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#173530]">
          ShobDeal Catalog
        </p>
        <div className="mt-2 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h1 className="font-serif text-4xl sm:text-5xl text-[#0a0a0a]">
            {selectedCat === "all"
              ? "All Curated Editions"
              : HEADER_FILTER_TABS.find((t) => t.id === selectedCat)?.label ||
                categories.find((c) => c.slug === selectedCat)?.name ||
                "Collection"}
          </h1>
          <p className="text-xs text-[#6d6b66] max-w-md">
            Handcrafted wooden frames with protective glass, Islamic
            calligraphy, and bespoke gift boxes—made in Dhaka and delivered
            across Bangladesh.
          </p>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleCatChange("all")}
            className={`px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
              selectedCat === "all"
                ? "bg-[#173530] text-white"
                : "bg-[#f6f5f2] text-[#0a0a0a] hover:bg-[#e6e4df]"
            }`}
          >
            All
          </button>
          {HEADER_FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleCatChange(tab.id)}
              className={`px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                selectedCat === tab.id
                  ? "bg-[#173530] text-white"
                  : "bg-[#f6f5f2] text-[#0a0a0a] hover:bg-[#e6e4df]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search, Sale Toggle & Sort */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="h-4 w-4 text-[#7c7972] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search editions..."
              className="w-full sm:w-56 border border-[#dcdad4] bg-white pl-9 pr-3 py-2 text-xs text-[#0a0a0a] focus:border-[#173530] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlySale(!onlySale)}
            className={`inline-flex items-center gap-1.5 border px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] cursor-pointer transition-colors ${
              onlySale
                ? "border-[#0a0a0a] bg-[#0a0a0a] text-white"
                : "border-[#dcdad4] bg-white text-[#0a0a0a] hover:border-[#0a0a0a]"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            On Sale
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-[#dcdad4] bg-white px-3 py-2 text-xs text-[#0a0a0a] focus:border-[#173530] focus:outline-none"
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
              <div className="aspect-[4/5] bg-[#f3f1ec] animate-pulse" />
              <div className="h-4 w-3/4 bg-[#f3f1ec] animate-pulse" />
              <div className="h-3 w-1/2 bg-[#f3f1ec] animate-pulse" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="border border-[#e6e4df] bg-[#faf9f7] py-20 text-center">
          <p className="font-serif text-2xl text-[#0a0a0a]">
            No matching pieces found
          </p>
          <p className="mt-2 text-xs text-[#6d6b66]">
            Try clearing your filters or request a custom dimension via our
            studio.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm("");
              setOnlySale(false);
              handleCatChange("all");
            }}
            className="mt-5 bg-[#173530] text-white px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
          >
            Reset Filters
          </button>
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
        <div className="mx-auto max-w-[1440px] px-8 py-20 text-xs text-[#6d6b66]">
          Loading catalog...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
