"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { MainNavCategory } from "@/data/navigation";

interface MegaMenuProps {
  category: MainNavCategory | null;
  onClose: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

export function MegaMenu({
  category,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: MegaMenuProps) {
  const gridClass =
    category?.columnsLayout === "five"
      ? "grid-cols-5"
      : category?.columnsLayout === "three"
      ? "grid-cols-3 max-w-4xl"
      : "grid-cols-2 max-w-2xl";

  return (
    <AnimatePresence>
      {category && (
        <>
          {/* Subtle editorial backdrop scrim beneath the open mega menu */}
          <motion.div
            key="megamenu-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            onMouseEnter={onMouseLeave}
            className="fixed inset-x-0 top-[73px] bottom-0 z-30 bg-black/15 pointer-events-auto"
          />

          {/* Full-width Mega Menu Panel aligned directly beneath header */}
          <motion.div
            key={category.id}
            role="region"
            aria-label={`${category.label} menu`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            className="absolute left-0 right-0 top-full z-40 w-full bg-[#fcfbf9] border-b border-[#e6e4df] shadow-[0_20px_50px_-24px_rgba(10,10,10,0.18)]"
          >
            <div className="mx-auto max-w-[1440px] px-8 xl:px-12 py-10">
              {/* Optional status banner for upcoming categories (zero fake links) */}
              {category.statusBanner && (
                <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#e6e4df] bg-white px-6 py-4">
                  <div className="max-w-2xl">
                    <p className="font-serif text-xl text-[#0a0a0a]">
                      {category.statusBanner.title}
                    </p>
                    <p className="mt-1 text-[13px] text-[#5c5c58] leading-relaxed">
                      {category.statusBanner.description}
                    </p>
                  </div>
                  {category.statusBanner.ctaHref &&
                    category.statusBanner.ctaLabel && (
                      <Link
                        href={category.statusBanner.ctaHref}
                        onClick={onClose}
                        className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-medium italic text-[#173530] hover:underline underline-offset-4"
                      >
                        {category.statusBanner.ctaLabel}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                </div>
              )}

              {/* Multi-column Editorial Category Grid */}
              <div className={`grid gap-x-8 xl:gap-x-12 gap-y-8 ${gridClass}`}>
                {category.columns.map((col) => (
                  <div key={col.heading} className="min-w-0">
                    {/* Column Heading */}
                    <div className="border-b border-[#e2dfd9] pb-2.5 mb-3.5">
                      {col.headingHref ? (
                        <Link
                          href={col.headingHref}
                          onClick={onClose}
                          className="font-serif text-[19px] font-semibold tracking-[0.01em] text-[#0a0a0a] hover:text-[#173530] transition-colors"
                        >
                          {col.heading}
                        </Link>
                      ) : (
                        <h3 className="font-serif text-[19px] font-semibold tracking-[0.01em] text-[#0a0a0a]">
                          {col.heading}
                        </h3>
                      )}
                    </div>

                    {col.emptyNote && (
                      <p className="mb-3 text-[12px] leading-relaxed text-[#76736c]">
                        {col.emptyNote}
                      </p>
                    )}

                    {/* Vertical Subcategory List */}
                    <ul className="space-y-2.5">
                      {col.items.map((item) => (
                        <li key={`${col.heading}-${item.label}`}>
                          {item.href ? (
                            <Link
                              href={item.href}
                              onClick={onClose}
                              className={`block transition-colors leading-snug ${
                                item.isViewAll
                                  ? "pt-1 font-serif italic text-[15px] text-[#173530] hover:text-[#0a0a0a] hover:underline underline-offset-4"
                                  : "text-[13px] font-normal text-[#4c4b47] hover:text-[#173530] hover:translate-x-0.5 transition-transform"
                              }`}
                            >
                              {item.label}
                            </Link>
                          ) : (
                            <span
                              aria-disabled="true"
                              className="inline-flex items-center gap-2 text-[13px] text-[#9b9890] cursor-default leading-snug"
                            >
                              <span>{item.label}</span>
                              {item.note && (
                                <span className="text-[9.5px] uppercase tracking-[0.14em] text-[#a6a29a] border border-[#e6e4df] px-1.5 py-[1px]">
                                  {item.note}
                                </span>
                              )}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
