"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  PackageSearch,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { MAIN_NAV_CATEGORIES } from "@/data/navigation";
import { api } from "@/lib/api";
import type { Category } from "@/types";
import { BrandLogo } from "./BrandLogo";

interface CategoryDirectoryDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CategoryDirectoryDrawer({
  open,
  onClose,
}: CategoryDirectoryDrawerProps) {
  const [liveCategories, setLiveCategories] = useState<Category[]>([]);
  // Mobile/accordion expansion state
  const [expandedMain, setExpandedMain] = useState<string | null>("home-decor");
  const [expandedCol, setExpandedCol] = useState<string | null>("home-decor::Art");

  useEffect(() => {
    if (!open) return;
    api
      .getCategories()
      .then(setLiveCategories)
      .catch(() => {});
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const toggleMain = (id: string) => {
    setExpandedMain((prev) => (prev === id ? null : id));
  };

  const toggleCol = (key: string) => {
    setExpandedCol((prev) => (prev === key ? null : key));
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="ShobDeal Complete Category Directory"
        >
          {/* Dimmed backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
          />

          {/* Slide-over Comprehensive Category Directory Panel */}
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            className="relative z-10 flex h-dvh w-full max-w-[920px] flex-col bg-[#fcfbf9] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#e6e4df] bg-white px-6 sm:px-8 h-[72px] shrink-0">
              <div className="flex items-center gap-4">
                <Link href="/" onClick={onClose}>
                  <BrandLogo variant="dark" size="sm" />
                </Link>
                <span className="hidden sm:inline-block h-4 w-px bg-[#e6e4df]" />
                <span className="hidden sm:inline-block text-[11px] uppercase tracking-[0.2em] text-[#6d6b66]">
                  All Categories Directory
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs uppercase tracking-[0.14em] text-[#4c4b47] hover:text-[#0a0a0a] transition-colors cursor-pointer"
                aria-label="Close category directory"
              >
                <span className="hidden sm:inline">Close</span>
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Directory Body */}
            <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-8">
              {/* Desktop & Tablet Spacious Multi-column Directory */}
              <div className="hidden md:block space-y-10">
                {MAIN_NAV_CATEGORIES.map((main) => (
                  <section
                    key={main.id}
                    className="border-b border-[#e6e4df] pb-8 last:border-b-0"
                  >
                    <div className="flex items-baseline justify-between mb-5">
                      {main.href ? (
                        <Link
                          href={main.href}
                          onClick={onClose}
                          className="font-serif text-2xl font-medium text-[#0a0a0a] hover:text-[#173530] transition-colors"
                        >
                          {main.label}
                        </Link>
                      ) : (
                        <h2 className="font-serif text-2xl font-medium text-[#0a0a0a]">
                          {main.label}
                        </h2>
                      )}
                      {main.href && (
                        <Link
                          href={main.href}
                          onClick={onClose}
                          className="font-serif italic text-sm text-[#173530] hover:underline underline-offset-4"
                        >
                          Explore {main.label}
                        </Link>
                      )}
                    </div>

                    {main.statusBanner && (
                      <p className="mb-4 text-xs text-[#6d6b66] bg-white border border-[#eceae4] px-4 py-2.5">
                        {main.statusBanner.description}
                      </p>
                    )}

                    <div
                      className={`grid gap-x-8 gap-y-6 ${
                        main.columnsLayout === "five"
                          ? "grid-cols-2 lg:grid-cols-3"
                          : main.columnsLayout === "three"
                          ? "grid-cols-3"
                          : "grid-cols-2"
                      }`}
                    >
                      {main.columns.map((col) => (
                        <div key={`${main.id}-${col.heading}`}>
                          <h3 className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0a0a0a] border-b border-[#eceae4] pb-1.5 mb-2.5">
                            {col.heading}
                          </h3>
                          {col.emptyNote && (
                            <p className="text-[11px] text-[#7a7770] mb-2 leading-relaxed">
                              {col.emptyNote}
                            </p>
                          )}
                          <ul className="space-y-1.5">
                            {col.items.map((item) => (
                              <li key={`${col.heading}-${item.label}`}>
                                {item.href ? (
                                  <Link
                                    href={item.href}
                                    onClick={onClose}
                                    className={`text-[13px] transition-colors ${
                                      item.isViewAll
                                        ? "font-serif italic text-[#173530] hover:underline underline-offset-4"
                                        : "text-[#5c5c58] hover:text-[#173530]"
                                    }`}
                                  >
                                    {item.label}
                                  </Link>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[#9b9890]">
                                    <span>{item.label}</span>
                                    {item.note && (
                                      <span className="text-[9px] uppercase tracking-[0.12em] border border-[#e6e4df] px-1">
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
                  </section>
                ))}
              </div>

              {/* Mobile Expandable Nested Accordion */}
              <div className="md:hidden divide-y divide-[#e6e4df]">
                {MAIN_NAV_CATEGORIES.map((main) => {
                  const isOpen = expandedMain === main.id;
                  return (
                    <div key={main.id} className="py-1">
                      <button
                        type="button"
                        onClick={() => toggleMain(main.id)}
                        className="flex w-full items-center justify-between py-3.5 text-left cursor-pointer"
                        aria-expanded={isOpen}
                      >
                        <span className="font-serif text-[21px] font-medium text-[#0a0a0a]">
                          {main.label}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 text-[#5c5c58] transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-[#173530]" : ""
                          }`}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22 }}
                            className="overflow-hidden"
                          >
                            <div className="pb-4 pl-2 space-y-2">
                              {main.statusBanner && (
                                <p className="text-xs text-[#6d6b66] bg-white border border-[#eceae4] p-3 mb-2 leading-relaxed">
                                  {main.statusBanner.description}
                                </p>
                              )}

                              {main.columns.map((col) => {
                                const colKey = `${main.id}::${col.heading}`;
                                const colOpen = expandedCol === colKey;
                                return (
                                  <div
                                    key={colKey}
                                    className="border-l border-[#e2dfd9] pl-3.5"
                                  >
                                    <button
                                      type="button"
                                      onClick={() => toggleCol(colKey)}
                                      className="flex w-full items-center justify-between py-2 text-left text-[12px] font-semibold uppercase tracking-[0.12em] text-[#2c2c29] cursor-pointer"
                                      aria-expanded={colOpen}
                                    >
                                      <span>{col.heading}</span>
                                      <ChevronDown
                                        className={`h-3.5 w-3.5 text-[#7a7770] transition-transform duration-200 ${
                                          colOpen ? "rotate-180" : ""
                                        }`}
                                      />
                                    </button>
                                    <AnimatePresence initial={false}>
                                      {colOpen && (
                                        <motion.ul
                                          initial={{ height: 0, opacity: 0 }}
                                          animate={{
                                            height: "auto",
                                            opacity: 1,
                                          }}
                                          exit={{ height: 0, opacity: 0 }}
                                          transition={{ duration: 0.18 }}
                                          className="overflow-hidden space-y-2 pb-2.5 pl-1"
                                        >
                                          {col.emptyNote && (
                                            <li className="text-[11px] text-[#7a7770] leading-relaxed">
                                              {col.emptyNote}
                                            </li>
                                          )}
                                          {col.items.map((item) => (
                                            <li key={`${colKey}-${item.label}`}>
                                              {item.href ? (
                                                <Link
                                                  href={item.href}
                                                  onClick={onClose}
                                                  className={`block text-[13px] ${
                                                    item.isViewAll
                                                      ? "font-serif italic text-[#173530] underline underline-offset-4 pt-0.5"
                                                      : "text-[#5c5c58]"
                                                  }`}
                                                >
                                                  {item.label}
                                                </Link>
                                              ) : (
                                                <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[#9b9890]">
                                                  <span>{item.label}</span>
                                                  {item.note && (
                                                    <span className="text-[9px] uppercase tracking-[0.12em] border border-[#e6e4df] px-1">
                                                      {item.note}
                                                    </span>
                                                  )}
                                                </span>
                                              )}
                                            </li>
                                          ))}
                                        </motion.ul>
                                      )}
                                    </AnimatePresence>
                                  </div>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>

              {/* Live Storefront Collections from Backend DB (catches any category not in main nav) */}
              {liveCategories.length > 0 && (
                <section className="mt-8 pt-8 border-t border-[#e6e4df]">
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#173530] mb-4">
                    All Live Storefront Collections
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href="/shop"
                      onClick={onClose}
                      className="border border-[#173530] bg-[#173530] text-white px-3.5 py-1.5 text-[12px] italic font-serif hover:bg-[#102723] transition-colors"
                    >
                      Browse All Editions
                    </Link>
                    {liveCategories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/shop?category=${cat.slug}`}
                        onClick={onClose}
                        className="border border-[#dcdad4] bg-white px-3.5 py-1.5 text-[12px] text-[#2c2c29] hover:border-[#173530] hover:text-[#173530] transition-colors"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Footer Utility Strip */}
            <div className="border-t border-[#e6e4df] bg-white px-6 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4 text-[12px] shrink-0">
              <div className="flex flex-wrap items-center gap-5">
                <Link
                  href="/track-order"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 text-[#2c2c29] hover:text-[#173530] transition-colors"
                >
                  <PackageSearch className="h-4 w-4 text-[#173530]" />
                  <span>Track Order</span>
                </Link>
                <Link
                  href="/custom-gifting"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 text-[#2c2c29] hover:text-[#173530] transition-colors"
                >
                  <Sparkles className="h-4 w-4 text-[#173530]" />
                  <span>Custom &amp; Bulk Studio</span>
                </Link>
              </div>
              <Link
                href="/admin"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5c5c58] hover:text-[#173530] transition-colors"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Admin Portal</span>
              </Link>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
