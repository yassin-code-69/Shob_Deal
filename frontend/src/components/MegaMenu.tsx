"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronRight } from "lucide-react";
import { api } from "@/lib/api";
import { JOURNAL_ARTICLES, type JournalArticle } from "@/data/journal";
import {
  CORPORATE_MENU_COLUMNS,
  JOURNAL_MENU_COLUMNS,
  SHOP_SEGMENTS,
  type MegaMenuColumn,
} from "@/data/navigation";

export type TopNavMenu = null | "shop" | "journal" | "corporate";

interface MegaMenuProps {
  activeMenu: TopNavMenu;
  onClose: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

export function MegaMenu({
  activeMenu,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: MegaMenuProps) {
  const [activeSegmentId, setActiveSegmentId] = useState<string>("home-decor");
  const [liveJournals, setLiveJournals] =
    useState<JournalArticle[]>(JOURNAL_ARTICLES);

  useEffect(() => {
    api
      .getJournal()
      .then((res) => {
        if (res && res.length > 0) {
          setLiveJournals(res as JournalArticle[]);
        }
      })
      .catch(() => {});
  }, []);

  const featuredJournal =
    liveJournals.find((a) => a.featured) || liveJournals[0] || JOURNAL_ARTICLES[0];
  const latestPublishedJournals = liveJournals.slice(0, 3);

  const activeSegment =
    SHOP_SEGMENTS.find((s) => s.id === activeSegmentId) || SHOP_SEGMENTS[1];

  return (
    <AnimatePresence>
      {activeMenu && (
        <>
          {/* Neutral dim backdrop below header */}
          <motion.div
            key="megamenu-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            onMouseEnter={onMouseLeave}
            className="fixed inset-x-0 top-[104px] bottom-0 z-30 bg-[#242321]/25"
          />

          {/* Full-width Soho Home-inspired Mega Menu Panel */}
          <motion.div
            key={activeMenu}
            role="region"
            aria-label={`${activeMenu} mega menu`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            className="absolute left-0 right-0 top-full z-40 w-full bg-[#F2EEE6] border-b border-[#242321]/15 shadow-[0_24px_48px_-24px_rgba(36,35,33,0.2)]"
          >
            {activeMenu === "shop" && (
              <div className="w-full flex min-h-[420px]">
                {/* Left Column: Final 8 Main Segments Order */}
                <div className="w-[240px] xl:w-[270px] shrink-0 border-r border-[#242321]/12 py-8 px-6 xl:px-8 flex flex-col justify-between bg-[#F2EEE6]">
                  <ul className="space-y-1.5">
                    {SHOP_SEGMENTS.map((seg) => {
                      const selected = seg.id === activeSegment.id;
                      return (
                        <li key={seg.id}>
                          <Link
                            href={seg.href}
                            onMouseEnter={() => setActiveSegmentId(seg.id)}
                            onFocus={() => setActiveSegmentId(seg.id)}
                            onClick={onClose}
                            className={`flex items-center justify-between py-2 text-[15px] transition-colors ${
                              selected
                                ? "font-semibold text-[#29453F]"
                                : "font-normal text-[#242321]/80 hover:text-[#29453F]"
                            }`}
                          >
                            <span>{seg.label}</span>
                            <ChevronRight
                              className={`h-3.5 w-3.5 transition-opacity ${
                                selected ? "opacity-100 text-[#29453F]" : "opacity-0"
                              }`}
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>

                  <p className="pt-6 border-t border-[#242321]/12 text-[11px] text-[#57544f] leading-relaxed">
                    Solid wood frames, archival calligraphy &amp; curated gift
                    hampers crafted in Dhaka.
                  </p>
                </div>

                {/* Right Panel: Subcategories + Editorial Promo */}
                <div className="flex-1 bg-[#EAE4D8]/65 py-8 px-8 xl:px-10 flex flex-col justify-between gap-8">
                  <div>
                    <div className="flex items-baseline justify-between border-b border-[#242321]/12 pb-3 mb-6">
                      <div>
                        <h3 className="font-serif text-2xl text-[#242321]">
                          {activeSegment.label}
                        </h3>
                        <p className="text-xs text-[#57544f] mt-0.5">
                          {activeSegment.tagline}
                        </p>
                      </div>
                      <Link
                        href={activeSegment.href}
                        onClick={onClose}
                        className="font-serif italic text-sm text-[#29453F] hover:underline underline-offset-4 shrink-0"
                      >
                        Explore {activeSegment.label}
                      </Link>
                    </div>

                    <div className="grid grid-cols-12 gap-8 items-start">
                      <div
                        className={`${
                          activeSegment.columns.length >= 5
                            ? "col-span-9 grid grid-cols-5 gap-6"
                            : activeSegment.columns.length === 3
                            ? "col-span-8 grid grid-cols-3 gap-7"
                            : activeSegment.columns.length === 2
                            ? "col-span-8 grid grid-cols-2 gap-8"
                            : "col-span-8 grid grid-cols-1 gap-6"
                        }`}
                      >
                        {activeSegment.columns.map((col) => (
                          <ColumnBlock
                            key={`${activeSegment.id}-${col.heading}`}
                            col={col}
                            onClose={onClose}
                          />
                        ))}
                      </div>

                      {/* Promotional Image Card per Active Segment */}
                      <div
                        className={
                          activeSegment.columns.length >= 5
                            ? "col-span-3"
                            : "col-span-4"
                        }
                      >
                        <Link
                          href={activeSegment.promoHref}
                          onClick={onClose}
                          className="group block bg-[#F2EEE6] border border-[#242321]/12 overflow-hidden"
                        >
                          <div className="aspect-[4/3] w-full overflow-hidden">
                            <img
                              src={activeSegment.promoImage}
                              alt={activeSegment.promoTitle}
                              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                          </div>
                          <div className="p-4">
                            <p className="font-serif text-lg text-[#242321] group-hover:text-[#29453F] transition-colors">
                              {activeSegment.promoTitle}
                            </p>
                            <p className="mt-1 text-xs text-[#57544f] leading-relaxed">
                              {activeSegment.promoDescription}
                            </p>
                            <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[#29453F]">
                              Discover <ArrowRight className="h-3 w-3" />
                            </span>
                          </div>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeMenu === "journal" && (
              <div className="w-full px-8 xl:px-12 py-9 grid grid-cols-12 gap-8 items-start">
                <div className="col-span-8 grid grid-cols-4 gap-8">
                  {JOURNAL_MENU_COLUMNS.map((col) => (
                    <ColumnBlock
                      key={col.heading}
                      col={col}
                      onClose={onClose}
                    />
                  ))}
                  <ColumnBlock
                    col={{
                      heading: "Latest Stories",
                      headingHref: "/journal",
                      items: [
                        ...latestPublishedJournals.map((a) => ({
                          label: a.title,
                          href: `/journal/${a.slug}`,
                        })),
                        {
                          label: "All Journal Articles",
                          href: "/journal",
                          isEmphasis: true,
                        },
                      ],
                    }}
                    onClose={onClose}
                  />
                </div>
                <div className="col-span-4">
                  <Link
                    href={`/journal/${featuredJournal.slug}`}
                    onClick={onClose}
                    className="group block bg-[#EAE4D8] border border-[#242321]/12 overflow-hidden"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden">
                      <img
                        src={featuredJournal.imageUrl}
                        alt={featuredJournal.title}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4">
                      <span className="text-[10px] uppercase tracking-[0.18em] text-[#643940] font-semibold">
                        Featured Story · {featuredJournal.category}
                      </span>
                      <p className="font-serif text-lg text-[#242321] mt-1">
                        {featuredJournal.title}
                      </p>
                      <span className="mt-2 inline-flex items-center gap-1 font-serif italic text-sm text-[#29453F]">
                        Read Article <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </Link>
                </div>
              </div>
            )}

            {activeMenu === "corporate" && (
              <div className="w-full px-8 xl:px-12 py-9 grid grid-cols-12 gap-8 items-start">
                <div className="col-span-7 grid grid-cols-2 gap-8">
                  {CORPORATE_MENU_COLUMNS.map((col) => (
                    <ColumnBlock
                      key={col.heading}
                      col={col}
                      onClose={onClose}
                    />
                  ))}
                </div>
                <div className="col-span-5">
                  <Link
                    href="/corporate"
                    onClick={onClose}
                    className="group flex bg-[#29453F] text-[#F2EEE6] overflow-hidden"
                  >
                    <div className="w-2/5 overflow-hidden">
                      <img
                        src="/images/curated/corporate-hamper.jpg"
                        alt="Corporate Gifting"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <div className="w-3/5 p-6 flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] uppercase tracking-[0.18em] text-[#F2EEE6]/75">
                          Corporate Gifting
                        </span>
                        <p className="font-serif text-2xl mt-1 leading-snug">
                          Gifts that make an impression.
                        </p>
                        <p className="mt-2 text-xs text-[#F2EEE6]/80 leading-relaxed">
                          Branded executive leather sets, wall frames, and
                          occasion hampers tailored for teams &amp; clients.
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] underline underline-offset-4">
                        Explore Corporate <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function ColumnBlock({
  col,
  onClose,
}: {
  col: MegaMenuColumn;
  onClose: () => void;
}) {
  return (
    <div className="min-w-0">
      <div className="border-b border-[#242321]/14 pb-2 mb-3">
        {col.headingHref ? (
          <Link
            href={col.headingHref}
            onClick={onClose}
            className="font-serif text-[17px] font-bold text-[#242321] hover:text-[#29453F] transition-colors"
          >
            {col.heading}
          </Link>
        ) : (
          <h4 className="font-serif text-[17px] font-bold text-[#242321]">
            {col.heading}
          </h4>
        )}
      </div>
      <ul className="space-y-2">
        {col.items.map((item) => (
          <li key={`${col.heading}-${item.label}`}>
            <Link
              href={item.href}
              onClick={onClose}
              className={`block text-[13px] leading-snug transition-colors ${
                item.isEmphasis
                  ? "pt-1 font-serif italic text-[14.5px] text-[#29453F] hover:underline underline-offset-4"
                  : "text-[#242321]/80 hover:text-[#29453F]"
              }`}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
