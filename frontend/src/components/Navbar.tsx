"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { BrandLogo } from "./BrandLogo";
import { MegaMenu, type TopNavMenu } from "./MegaMenu";
import { CategoryDirectoryDrawer } from "./CategoryDirectoryDrawer";

export function Navbar() {
  const pathname = usePathname();
  const {
    settings,
    setBagOpen,
    setSearchOpen,
    setActiveModal,
    cartCount,
    wishlist,
    userAccount,
  } = useStore();

  const [activeMenu, setActiveMenu] = useState<TopNavMenu>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isHome = pathname === "/";
  const isTransparent = isHome && !scrolled && !activeMenu && !hovered;

  const clearTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const openMenu = (menu: TopNavMenu) => {
    clearTimer();
    setActiveMenu(menu);
  };

  const scheduleClose = () => {
    clearTimer();
    closeTimerRef.current = setTimeout(() => setActiveMenu(null), 150);
  };

  const closeImmediately = () => {
    clearTimer();
    setActiveMenu(null);
  };

  useEffect(() => {
    closeImmediately();
    setMobileOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeImmediately();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      clearTimer();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <header
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => {
          setHovered(false);
          scheduleClose();
        }}
        className={`sticky top-0 z-40 w-full transition-colors duration-300 ${
          isHome ? "-mb-[68px]" : ""
        } ${
          isTransparent
            ? "bg-transparent border-b border-transparent"
            : "bg-[#F2EEE6] border-b border-[#242321]/14"
        }`}
      >
        {/* Utility Bar (Soho Home style) */}
        <div className="bg-[#242321] text-[#F2EEE6] text-[11px] font-light tracking-[0.04em]">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-8 h-9 flex items-center justify-between gap-4">
            <span className="hidden md:inline truncate">
              Nationwide Delivery · Bangladesh
            </span>

            <div className="flex-1 text-center truncate">
              <span>{settings.announcementText}</span>
              <span className="hidden sm:inline"> · </span>
              <button
                type="button"
                onClick={() => setActiveModal("newsletter")}
                className="hidden sm:inline underline underline-offset-4 hover:text-white cursor-pointer"
              >
                The ShobDeal Edit
              </button>
            </div>

            <div className="hidden md:flex items-center gap-5 shrink-0">
              <Link
                href="/track-order"
                className="hover:underline underline-offset-4"
              >
                Track Order
              </Link>
              <button
                type="button"
                onClick={() => setActiveModal("register")}
                className="hover:underline underline-offset-4 cursor-pointer"
              >
                Membership
              </button>
            </div>
          </div>
        </div>

        {/* Main Header — Centered-Logo Architecture */}
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 h-[68px] grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          {/* Left Navigation: Shop · The Journal · Corporate */}
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className={`lg:hidden p-2 -ml-2 transition-colors cursor-pointer ${
                isTransparent ? "text-[#F2EEE6]" : "text-[#242321]"
              }`}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-6 xl:gap-8"
            >
              {[
                { id: "shop" as const, label: "Shop", href: "/shop" },
                { id: "journal" as const, label: "The Journal", href: "/journal" },
                {
                  id: "corporate" as const,
                  label: "Corporate",
                  href: "/corporate",
                },
              ].map((item) => {
                const isActive =
                  activeMenu === item.id ||
                  (item.href !== "/shop" && pathname?.startsWith(item.href));
                return (
                  <div
                    key={item.id}
                    onMouseEnter={() => openMenu(item.id)}
                    onFocus={() => openMenu(item.id)}
                  >
                    <Link
                      href={item.href}
                      onClick={closeImmediately}
                      className={`py-5 text-[13px] tracking-[0.03em] whitespace-nowrap transition-colors ${
                        isActive
                          ? isTransparent
                            ? "font-semibold text-white underline underline-offset-8"
                            : "font-semibold text-[#29453F] underline underline-offset-8"
                          : isTransparent
                          ? "font-normal text-[#F2EEE6] hover:text-white"
                          : "font-normal text-[#242321] hover:text-[#29453F]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Center: Precisely Horizontally Centered ShobDeal Logo */}
          <div className="justify-self-center">
            <Link
              href="/"
              onClick={closeImmediately}
              className="inline-flex items-center"
              aria-label="ShobDeal Home"
            >
              <BrandLogo variant={isTransparent ? "light" : "dark"} size="md" />
            </Link>
          </div>

          {/* Right Navigation: Sign In · ShobDeal Club · Search · Wishlist · Shopping Bag */}
          <div
            className={`flex items-center justify-end gap-3 sm:gap-5 text-[13px] transition-colors ${
              isTransparent ? "text-[#F2EEE6]" : "text-[#242321]"
            }`}
          >
            <button
              type="button"
              onClick={() => {
                closeImmediately();
                setActiveModal("signin");
              }}
              className={`hidden lg:inline-block whitespace-nowrap transition-colors cursor-pointer ${
                isTransparent ? "hover:text-white" : "hover:text-[#29453F]"
              }`}
            >
              {userAccount ? userAccount.name : "Sign In"}
            </button>

            <button
              type="button"
              onClick={() => {
                closeImmediately();
                setActiveModal("register");
              }}
              className={`hidden xl:inline-block whitespace-nowrap transition-colors cursor-pointer ${
                isTransparent ? "hover:text-white" : "hover:text-[#29453F]"
              }`}
            >
              ShobDeal Club
            </button>

            <button
              type="button"
              onClick={() => {
                closeImmediately();
                setSearchOpen(true);
              }}
              className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                isTransparent ? "hover:text-white" : "hover:text-[#29453F]"
              }`}
              aria-label="Search"
            >
              <Search className="h-[17px] w-[17px]" strokeWidth={1.65} />
              <span className="hidden xl:inline">Search</span>
            </button>

            <button
              type="button"
              onClick={() => {
                closeImmediately();
                setActiveModal("wishlist");
              }}
              className={`relative inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                isTransparent ? "hover:text-white" : "hover:text-[#29453F]"
              }`}
              aria-label={`Wishlist (${wishlist.length})`}
            >
              <Heart className="h-[17px] w-[17px]" strokeWidth={1.65} />
              <span className="hidden xl:inline">Wishlist</span>
              {wishlist.length > 0 && (
                <span
                  className={`text-[10px] font-semibold ${
                    isTransparent ? "text-[#F2EEE6]" : "text-[#643940]"
                  }`}
                >
                  ({wishlist.length})
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                closeImmediately();
                setBagOpen(true);
              }}
              className={`relative inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                isTransparent ? "hover:text-white" : "hover:text-[#29453F]"
              }`}
              aria-label={`Shopping Bag (${cartCount})`}
            >
              <ShoppingBag className="h-[17px] w-[17px]" strokeWidth={1.65} />
              <span className="hidden sm:inline whitespace-nowrap">
                Shopping Bag
              </span>
              <span
                className={`inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold transition-colors ${
                  isTransparent
                    ? "bg-[#F2EEE6] text-[#242321]"
                    : "bg-[#29453F] text-[#F2EEE6]"
                }`}
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Desktop Hover Mega Menu */}
        <div className="hidden lg:block">
          <MegaMenu
            activeMenu={activeMenu}
            onClose={closeImmediately}
            onMouseEnter={clearTimer}
            onMouseLeave={scheduleClose}
          />
        </div>
      </header>

      {/* Mobile Nested Navigation Drawer */}
      <CategoryDirectoryDrawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
    </>
  );
}
