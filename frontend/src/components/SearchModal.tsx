"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Search, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { api, formatBDT } from "@/lib/api";
import type { Product } from "@/types";

export function SearchModal() {
  const router = useRouter();
  const { isSearchOpen, setSearchOpen } = useStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSearchOpen, setSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) return;
    const timer = setTimeout(() => {
      setLoading(true);
      api
        .getProducts({ search: query })
        .then((res) => setResults(res.slice(0, 6)))
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 180);
    return () => clearTimeout(timer);
  }, [query, isSearchOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    const trimmed = query.trim();
    router.push(
      trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : "/shop"
    );
  };

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Search ShobDeal catalogue"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-2xl bg-[#F2EEE6] shadow-2xl border border-[#242321]/15"
          >
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-3 border-b border-[#242321]/15 px-5 py-4 bg-white"
            >
              <Search className="h-4 w-4 text-[#29453F] shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search calligraphy, wall frames, hampers..."
                className="flex-1 text-sm text-[#242321] placeholder:text-[#57544f]/60 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="text-[11px] uppercase tracking-[0.12em] text-[#8b8982] hover:text-[#0a0a0a] cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 text-[#5c5c58] hover:text-[#0a0a0a] cursor-pointer"
                aria-label="Close search"
              >
                <X className="h-5 w-5" />
              </button>
            </form>

            <div className="max-h-[60vh] overflow-y-auto p-5">
              {loading ? (
                <p className="text-xs text-[#6d6b66] py-6 text-center">
                  Searching catalogue...
                </p>
              ) : results.length === 0 ? (
                <p className="text-xs text-[#6d6b66] py-6 text-center">
                  No matching pieces found. Try &quot;Calligraphy&quot;,
                  &quot;Walnut&quot;, or &quot;Corporate&quot;.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {results.map((item) => (
                    <Link
                      key={item.id}
                      href={`/products/${item.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-3 p-2 hover:bg-[#f6f5f2] transition-colors border border-transparent hover:border-[#e6e4df]"
                    >
                      <img
                        src={
                          item.images?.[0] || "/images/shobdeal/cover-gallery.jpg"
                        }
                        alt={item.title}
                        className="h-16 w-14 object-cover bg-[#f6f5f2]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-[#0a0a0a] truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-[#6d6b66] truncate">
                          {item.subtitle}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[#29453F]">
                          {formatBDT(item.basePrice)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              <div className="mt-4 pt-3 border-t border-[#efede8] flex justify-end">
                <Link
                  href={`/shop${query.trim() ? `?search=${encodeURIComponent(query.trim())}` : ""}`}
                  onClick={() => setSearchOpen(false)}
                  className="inline-flex items-center gap-1.5 font-serif italic text-sm text-[#29453F] hover:underline underline-offset-4"
                >
                  View All Results <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
