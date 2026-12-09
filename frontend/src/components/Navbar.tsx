"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { api, formatBDT } from "@/lib/api";
import type { Product } from "@/types";
import { BrandLogo } from "./BrandLogo";

const CATEGORY_LINKS = [
  { label: "Islamic Calligraphy", href: "/shop?category=islamic-calligraphy" },
  { label: "Wall Frames", href: "/shop?category=wall-art-frames" },
  { label: "Nikahnama & Memory", href: "/shop?category=nikahnama-memory" },
  { label: "Gallery Sets", href: "/shop?category=gallery-sets" },
  { label: "Corporate Gifting", href: "/custom-gifting" },
  { label: "Track Order", href: "/track-order" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { setBagOpen, cartCount } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Inline live search bar state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(() => {
      api
        .getProducts({ search: trimmed })
        .then((res) => setSearchResults(res.slice(0, 5)))
        .catch(() => setSearchResults([]));
    }, 180);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    const q = searchQuery.trim();
    router.push(q ? `/shop?search=${encodeURIComponent(q)}` : "/shop");
  };

  return (
    <>
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#e6e4df]">
      {/* Row 1: Logo · Styled Search Bar · Admin & Bag */}
      <div className="relative mx-auto flex max-w-[1440px] items-center justify-between gap-4 sm:gap-8 px-4 sm:px-8 h-[68px]">
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden p-2 -ml-2 text-[#0a0a0a] cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link
            href="/"
            className="shrink-0 absolute left-1/2 -translate-x-1/2 md:static md:translate-x-0"
          >
            <BrandLogo variant="dark" size="md" />
          </Link>
        </div>

        {/* Sleek Architectural Search Bar (Desktop) */}
        <div
          ref={searchBoxRef}
          className="hidden md:block relative flex-1 max-w-xl"
        >
          <form
            onSubmit={handleSearchSubmit}
            className={`flex items-center rounded-full border transition-all duration-200 px-4 py-1.5 ${
              searchFocused
                ? "bg-white border-[#173530] shadow-sm ring-2 ring-[#173530]/10"
                : "bg-[#f6f5f2] border-[#e6e4df] hover:border-[#cfccc4]"
            }`}
          >
            <Search className="h-4 w-4 text-[#173530] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 4 Qul frames, Nikahnama, corporate gift boxes..."
              className="w-full bg-transparent px-3 py-1 text-xs sm:text-[13px] text-[#0a0a0a] placeholder:text-[#8b8982] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSearchResults([]);
                }}
                className="p-1 text-[#8b8982] hover:text-[#0a0a0a] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="submit"
              className="ml-1 inline-flex items-center gap-1 rounded-full bg-[#173530] hover:bg-[#102723] text-white px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer shrink-0"
            >
              Search
            </button>
          </form>

          {/* Live Search Dropdown */}
          <AnimatePresence>
            {searchFocused && searchQuery.trim().length >= 2 && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                className="absolute left-0 right-0 top-full mt-2 bg-white border border-[#e6e4df] shadow-xl rounded-xl overflow-hidden z-50"
              >
                {searchResults.length === 0 ? (
                  <p className="px-4 py-5 text-xs text-[#6d6b66] text-center">
                    No matching pieces found for &ldquo;{searchQuery}&rdquo;.
                  </p>
                ) : (
                  <div className="divide-y divide-[#f3f1ec]">
                    {searchResults.map((item) => (
                      <Link
                        key={item.id}
                        href={`/products/${item.slug}`}
                        onClick={() => setSearchFocused(false)}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#faf9f7] transition-colors"
                      >
                        <img
                          src={
                            item.images?.[0] ||
                            "/images/shobdeal/cover-gallery.jpg"
                          }
                          alt={item.title}
                          className="h-11 w-9 object-cover bg-[#f6f5f2] border border-[#e6e4df]"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-[#0a0a0a] truncate">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-[#6d6b66] truncate">
                            {item.subtitle}
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-[#173530] shrink-0">
                          {formatBDT(item.basePrice)}
                        </span>
                      </Link>
                    ))}
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-[#faf9f7] text-[11px] font-semibold uppercase tracking-[0.14em] text-[#173530] hover:bg-[#f0ede6] cursor-pointer"
                    >
                      View All Results <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
          <Link
            href="/admin"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#dcdad4] hover:border-[#173530] bg-white px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#0a0a0a] hover:text-[#173530] transition-colors"
            title="Unified Admin Portal"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Admin</span>
          </Link>

          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#173530] hover:bg-[#102723] text-white px-3.5 py-1.5 transition-colors cursor-pointer"
            aria-label="Open bag"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline text-[11px] font-semibold uppercase tracking-[0.14em]">
              Bag
            </span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white text-[#173530] px-1.5 text-[10px] font-bold">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Search Bar Row */}
      <div className="md:hidden px-4 pb-3">
        <form
          onSubmit={handleSearchSubmit}
          className="flex items-center rounded-full border border-[#e6e4df] bg-[#f6f5f2] px-3.5 py-1.5"
        >
          <Search className="h-4 w-4 text-[#173530] shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search frames, calligraphy, gifts..."
            className="w-full bg-transparent px-2.5 py-0.5 text-xs text-[#0a0a0a] placeholder:text-[#8b8982] focus:outline-none"
          />
        </form>
      </div>

      {/* Row 2: Dedicated Centered Category Bar (Desktop) */}
      <nav
        aria-label="Primary categories"
        className="hidden lg:block border-t border-[#efede8] bg-[#faf9f7]/80"
      >
        <div className="mx-auto max-w-[1440px] px-8 h-11 flex items-center justify-center gap-8">
          {CATEGORY_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.label}
                href={link.href}
                className={`relative py-1 text-[11.5px] font-semibold uppercase tracking-[0.16em] transition-colors after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:bg-[#173530] after:transition-all after:duration-300 ${
                  active
                    ? "text-[#173530] after:w-full"
                    : "text-[#2c2c29] hover:text-[#173530] after:w-0 hover:after:w-full"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>

    </header>

      {/* Mobile Navigation Drawer (outside header so backdrop-blur doesn't trap fixed positioning) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="relative z-10 flex h-dvh w-80 max-w-[85vw] flex-col bg-white shadow-2xl p-6 overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-6 border-b border-[#e6e4df]">
                <BrandLogo variant="dark" size="sm" showSubtitle />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 text-[#5c5c58] hover:text-[#0a0a0a] cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 py-6 space-y-4">
                {CATEGORY_LINKS.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2 text-sm font-medium uppercase tracking-[0.14em] text-[#0a0a0a] border-b border-[#f3f1ec]"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 pt-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#173530]"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Admin Panel
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
