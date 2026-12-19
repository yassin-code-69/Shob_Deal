"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MoreVertical,
  PackageSearch,
  Search,
  ShoppingBag,
} from "lucide-react";
import { MAIN_NAV_CATEGORIES, type MainNavCategory } from "@/data/navigation";
import { useStore } from "@/context/StoreContext";
import { BrandLogo } from "./BrandLogo";
import { MegaMenu } from "./MegaMenu";
import { CategoryDirectoryDrawer } from "./CategoryDirectoryDrawer";

export function Navbar() {
  const pathname = usePathname();
  const { setBagOpen, setSearchOpen, cartCount } = useStore();

  // Desktop hover-based mega menu state with anti-flicker close timer
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Three-dot (⋮) comprehensive category directory panel / mobile accordion
  const [directoryOpen, setDirectoryOpen] = useState(false);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const openMegaMenu = (id: string) => {
    clearCloseTimer();
    setActiveCategoryId(id);
  };

  const scheduleCloseMegaMenu = () => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setActiveCategoryId(null);
    }, 150);
  };

  const closeMegaMenuImmediately = () => {
    clearCloseTimer();
    setActiveCategoryId(null);
  };

  // Close open menus on route change or Escape key
  useEffect(() => {
    closeMegaMenuImmediately();
    setDirectoryOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMegaMenuImmediately();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      clearCloseTimer();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeCategory: MainNavCategory | null =
    MAIN_NAV_CATEGORIES.find((cat) => cat.id === activeCategoryId) || null;

  return (
    <>
      <header
        onMouseLeave={scheduleCloseMegaMenu}
        className="sticky top-0 z-40 w-full bg-white border-b border-[#e6e4df]"
      >
        <div className="relative mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 xl:px-10 h-[72px]">
          {/* Left: ShobDeal Logo + Three-Dot (⋮) Global Category Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              href="/"
              onClick={closeMegaMenuImmediately}
              className="shrink-0 flex items-center"
              aria-label="ShobDeal Home"
            >
              <BrandLogo variant="dark" size="md" />
            </Link>

            <button
              type="button"
              onClick={() => {
                closeMegaMenuImmediately();
                setDirectoryOpen(true);
              }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#2c2c29] hover:bg-[#f6f5f2] hover:text-[#173530] transition-colors cursor-pointer"
              aria-label="Browse all categories"
              title="All Categories"
              aria-expanded={directoryOpen}
            >
              <MoreVertical className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </button>
          </div>

          {/* Center: Exact 6 Main Navigation Headings (Desktop Hover Mega Menu) */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center justify-center gap-5 xl:gap-8"
          >
            {MAIN_NAV_CATEGORIES.map((cat) => {
              const isOpen = activeCategoryId === cat.id;
              const isCurrentRoute =
                Boolean(cat.href) &&
                cat.href !== "/shop" &&
                pathname === cat.href?.split("?")[0] &&
                !cat.href?.includes("?");

              const triggerClass = `relative py-6 text-[12px] xl:text-[13px] font-medium tracking-[0.04em] whitespace-nowrap transition-colors cursor-pointer after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:bg-[#173530] after:transition-all after:duration-200 ${
                isOpen || isCurrentRoute
                  ? "text-[#173530] after:w-full"
                  : "text-[#1e1e1c] hover:text-[#173530] after:w-0 hover:after:w-full"
              }`;

              return (
                <div
                  key={cat.id}
                  onMouseEnter={() => openMegaMenu(cat.id)}
                  onFocus={() => openMegaMenu(cat.id)}
                  className="flex items-center"
                >
                  {cat.href ? (
                    <Link
                      href={cat.href}
                      onClick={closeMegaMenuImmediately}
                      className={triggerClass}
                      aria-expanded={isOpen}
                    >
                      {cat.label}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        isOpen
                          ? closeMegaMenuImmediately()
                          : openMegaMenu(cat.id)
                      }
                      className={triggerClass}
                      aria-expanded={isOpen}
                    >
                      {cat.label}
                    </button>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Right: Search Icon · Track Order · Cart Icon (far right) */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => {
                closeMegaMenuImmediately();
                setSearchOpen(true);
              }}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#1e1e1c] hover:bg-[#f6f5f2] hover:text-[#173530] transition-colors cursor-pointer"
              aria-label="Search"
              title="Search"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.65} />
            </button>

            <Link
              href="/track-order"
              onClick={closeMegaMenuImmediately}
              className={`inline-flex items-center gap-1.5 text-[12px] font-medium tracking-[0.03em] whitespace-nowrap transition-colors py-1 px-1.5 ${
                pathname === "/track-order"
                  ? "text-[#173530]"
                  : "text-[#1e1e1c] hover:text-[#173530]"
              }`}
              title="Track Order"
              aria-label="Track Order"
            >
              <PackageSearch
                className="h-[18px] w-[18px] lg:hidden xl:inline-block"
                strokeWidth={1.6}
              />
              <span className="hidden sm:inline">Track Order</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                closeMegaMenuImmediately();
                setBagOpen(true);
              }}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-[#1e1e1c] hover:bg-[#f6f5f2] hover:text-[#173530] transition-colors cursor-pointer"
              aria-label={`Cart (${cartCount} items)`}
              title="Cart"
            >
              <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.65} />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#173530] px-1 text-[9.5px] font-semibold text-white leading-none">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Full-Width Hover Mega Menu (Desktop) */}
        <div className="hidden lg:block">
          <MegaMenu
            category={activeCategory}
            onClose={closeMegaMenuImmediately}
            onMouseEnter={clearCloseTimer}
            onMouseLeave={scheduleCloseMegaMenu}
          />
        </div>
      </header>

      {/* Three-Dot (⋮) Comprehensive Category Directory & Mobile Accordion (outside header stacking context) */}
      <CategoryDirectoryDrawer
        open={directoryOpen}
        onClose={() => setDirectoryOpen(false)}
      />
    </>
  );
}
