"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Search, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { api, formatBDT } from "@/lib/api";
import type { Product } from "@/types";

export function SearchModal() {
  const { isSearchOpen, setSearchOpen } = useStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isSearchOpen) return;
    const timer = setTimeout(() => {
      setLoading(true);
      api
        .getProducts({ search: query })
        .then((res) => setResults(res.slice(0, 6)))
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 200);
    return () => clearTimeout(timer);
  }, [query, isSearchOpen]);

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="relative z-10 w-full max-w-2xl bg-white shadow-2xl border border-[#e6e4df]"
          >
            <div className="flex items-center gap-3 border-b border-[#e6e4df] px-5 py-4">
              <Search className="h-5 w-5 text-[#173530]" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 4 Qul frames, Nikahnama, Corporate Hampers..."
                className="flex-1 text-sm text-[#0a0a0a] placeholder:text-[#9b9890] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 text-[#5c5c58] hover:text-[#0a0a0a] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-5">
              {loading ? (
                <p className="text-xs text-[#6d6b66] py-6 text-center">
                  Searching catalog...
                </p>
              ) : results.length === 0 ? (
                <p className="text-xs text-[#6d6b66] py-6 text-center">
                  No matching pieces found. Try &quot;Calligraphy&quot;,
                  &quot;Walnut&quot;, or &quot;Corporate&quot;.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                        <p className="mt-1 text-xs font-semibold text-[#173530]">
                          {formatBDT(item.basePrice)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              <div className="mt-4 pt-3 border-t border-[#efede8] flex justify-end">
                <Link
                  href={`/shop${query ? `?search=${encodeURIComponent(query)}` : ""}`}
                  onClick={() => setSearchOpen(false)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#173530] hover:underline"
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
