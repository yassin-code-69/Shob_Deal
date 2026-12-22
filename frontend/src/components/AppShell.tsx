"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { StoreProvider } from "@/context/StoreContext";
import { Navbar } from "./Navbar";
import { CartDrawer } from "./CartDrawer";
import { SearchModal } from "./SearchModal";
import { GlobalModals } from "./Modals";
import { Footer } from "./Footer";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin");

  return (
    <StoreProvider>
      {isAdminRoute ? (
        <main className="min-h-screen bg-[#F2EEE6] text-[#242321]">{children}</main>
      ) : (
        <div className="flex min-h-screen flex-col bg-[#F2EEE6] text-[#242321]">
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <SearchModal />
          <GlobalModals />
        </div>
      )}
    </StoreProvider>
  );
}
