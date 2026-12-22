"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Heart,
  PackageSearch,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";
import {
  CORPORATE_MENU_COLUMNS,
  JOURNAL_MENU_COLUMNS,
  SHOP_SEGMENTS,
} from "@/data/navigation";
import { useStore } from "@/context/StoreContext";
import { BrandLogo } from "./BrandLogo";

interface CategoryDirectoryDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CategoryDirectoryDrawer({
  open,
  onClose,
}: CategoryDirectoryDrawerProps) {
  const { setActiveModal, wishlist, userAccount } = useStore();
  const [expandedTop, setExpandedTop] = useState<string | null>("shop");
  const [expandedSeg, setExpandedSeg] = useState<string | null>("home-decor");

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#242321]/50 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 310 }}
            className="relative z-10 flex h-dvh w-full max-w-[360px] flex-col bg-[#F2EEE6] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#242321]/14 bg-[#F2EEE6] px-5 h-[64px] shrink-0">
              <Link href="/" onClick={onClose}>
                <BrandLogo variant="dark" size="sm" />
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-[#242321] cursor-pointer"
                aria-label="Close navigation"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Expandable Nested Accordions */}
            <div className="flex-1 overflow-y-auto px-5 py-4 divide-y divide-[#242321]/12">
              {/* 1. SHOP (All 8 Segments in Exact Order) */}
              <div className="py-1">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedTop(expandedTop === "shop" ? null : "shop")
                  }
                  className="flex w-full items-center justify-between py-3 text-left font-serif text-xl text-[#242321] cursor-pointer"
                >
                  <span>Shop</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      expandedTop === "shop" ? "rotate-180 text-[#29453F]" : ""
                    }`}
                  />
                </button>

                {expandedTop === "shop" && (
                  <div className="pb-3 pl-2 space-y-1">
                    {SHOP_SEGMENTS.map((seg) => {
                      const segOpen = expandedSeg === seg.id;
                      return (
                        <div
                          key={seg.id}
                          className="border-l border-[#242321]/15 pl-3"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedSeg(segOpen ? null : seg.id)
                            }
                            className="flex w-full items-center justify-between py-2 text-left text-sm font-medium text-[#242321] cursor-pointer"
                          >
                            <span>{seg.label}</span>
                            <ChevronDown
                              className={`h-3.5 w-3.5 text-[#57544f] transition-transform ${
                                segOpen ? "rotate-180" : ""
                              }`}
                            />
                          </button>

                          {segOpen && (
                            <div className="pb-2.5 pl-1 space-y-3">
                              {seg.columns.map((col) => (
                                <div key={`${seg.id}-${col.heading}`}>
                                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#29453F] mb-1">
                                    {col.heading}
                                  </p>
                                  <ul className="space-y-1.5">
                                    {col.items.map((it) => (
                                      <li key={`${col.heading}-${it.label}`}>
                                        <Link
                                          href={it.href}
                                          onClick={onClose}
                                          className={`block text-[13px] ${
                                            it.isEmphasis
                                              ? "font-serif italic text-[#29453F] underline"
                                              : "text-[#57544f]"
                                          }`}
                                        >
                                          {it.label}
                                        </Link>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 2. THE JOURNAL */}
              <div className="py-1">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedTop(expandedTop === "journal" ? null : "journal")
                  }
                  className="flex w-full items-center justify-between py-3 text-left font-serif text-xl text-[#242321] cursor-pointer"
                >
                  <span>The Journal</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      expandedTop === "journal"
                        ? "rotate-180 text-[#29453F]"
                        : ""
                    }`}
                  />
                </button>
                {expandedTop === "journal" && (
                  <div className="pb-3 pl-3 space-y-3">
                    {JOURNAL_MENU_COLUMNS.map((col) => (
                      <div key={col.heading}>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#29453F] mb-1">
                          {col.heading}
                        </p>
                        <ul className="space-y-1.5">
                          {col.items.map((it) => (
                            <li key={it.label}>
                              <Link
                                href={it.href}
                                onClick={onClose}
                                className="block text-[13px] text-[#57544f]"
                              >
                                {it.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. CORPORATE */}
              <div className="py-1">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedTop(
                      expandedTop === "corporate" ? null : "corporate"
                    )
                  }
                  className="flex w-full items-center justify-between py-3 text-left font-serif text-xl text-[#242321] cursor-pointer"
                >
                  <span>Corporate</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      expandedTop === "corporate"
                        ? "rotate-180 text-[#29453F]"
                        : ""
                    }`}
                  />
                </button>
                {expandedTop === "corporate" && (
                  <div className="pb-3 pl-3 space-y-3">
                    {CORPORATE_MENU_COLUMNS.map((col) => (
                      <div key={col.heading}>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#29453F] mb-1">
                          {col.heading}
                        </p>
                        <ul className="space-y-1.5">
                          {col.items.map((it) => (
                            <li key={it.label}>
                              <Link
                                href={it.href}
                                onClick={onClose}
                                className="block text-[13px] text-[#57544f]"
                              >
                                {it.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Account & Quick Links */}
              <div className="py-4 space-y-3 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    setActiveModal("signin");
                  }}
                  className="flex w-full items-center gap-2.5 text-[#242321] cursor-pointer"
                >
                  <User className="h-4 w-4 text-[#29453F]" />
                  <span>
                    {userAccount ? userAccount.name : "Sign In / Account"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    setActiveModal("register");
                  }}
                  className="flex w-full items-center gap-2.5 text-[#242321] cursor-pointer"
                >
                  <Sparkles className="h-4 w-4 text-[#643940]" />
                  <span>ShobDeal Club</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    setActiveModal("wishlist");
                  }}
                  className="flex w-full items-center gap-2.5 text-[#242321] cursor-pointer"
                >
                  <Heart className="h-4 w-4 text-[#643940]" />
                  <span>Wishlist ({wishlist.length})</span>
                </button>
                <Link
                  href="/track-order"
                  onClick={onClose}
                  className="flex items-center gap-2.5 text-[#242321]"
                >
                  <PackageSearch className="h-4 w-4 text-[#29453F]" />
                  <span>Track Order</span>
                </Link>
                <Link
                  href="/admin"
                  onClick={onClose}
                  className="flex items-center gap-2.5 text-xs uppercase tracking-[0.14em] text-[#57544f] pt-2"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Admin Portal</span>
                </Link>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
