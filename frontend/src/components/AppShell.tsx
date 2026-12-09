"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { StoreProvider } from "@/context/StoreContext";
import { Navbar } from "./Navbar";
import { CartDrawer } from "./CartDrawer";
import { SearchModal } from "./SearchModal";
import { Footer } from "./Footer";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin");

  return (
    <StoreProvider>
      {isAdminRoute ? (
        <main className="min-h-screen bg-[#f6f5f2]">{children}</main>
      ) : (
        <div className="flex min-h-screen flex-col bg-white">
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <SearchModal />
        </div>
      )}
    </StoreProvider>
  );
}
