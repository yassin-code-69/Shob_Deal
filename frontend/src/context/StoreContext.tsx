"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { CartItem, GiftOptions, StoreSettings } from "@/types";

interface StoreContextType {
  cart: CartItem[];
  giftOptions: GiftOptions;
  settings: StoreSettings;
  isBagOpen: boolean;
  isSearchOpen: boolean;
  setBagOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, "key">, openDrawer?: boolean) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  setGiftOptions: React.Dispatch<React.SetStateAction<GiftOptions>>;
  cartCount: number;
  cartSubtotal: number;
}

const defaultSettings: StoreSettings = {
  brandName: "ShobDeal",
  announcementText:
    "Curated Wall Frames, Islamic Calligraphy & Bespoke Corporate Gifting · Nationwide Cash on Delivery",
  promoStripText:
    "Bespoke Sizing & Brand Personalization Available for Bulk Corporate Orders →",
  whatsappNumber: "+8801711000000",
  supportEmail: "info.shobdeal@gmail.com",
  storeAddress: "South Banasree, Block-G, Dhaka 1219, Bangladesh",
  dhakaShippingFee: 100,
  outsideShippingFee: 150,
  giftWrapFee: 60,
};

const defaultGift: GiftOptions = {
  isGift: false,
  giftWrapColor: "Forest Green",
  giftOccasion: "Nikah",
  giftMessage: "",
  hidePrice: false,
};

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [giftOptions, setGiftOptions] = useState<GiftOptions>(defaultGift);
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);
  const [isBagOpen, setBagOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("shobdeal_cart");
      if (savedCart) setCart(JSON.parse(savedCart));
      const savedGift = localStorage.getItem("shobdeal_gift");
      if (savedGift) setGiftOptions(JSON.parse(savedGift));
    } catch {
      // ignore storage errors
    }
    setHydrated(true);

    api
      .getSettings()
      .then((s) => setSettings(s))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("shobdeal_cart", JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("shobdeal_gift", JSON.stringify(giftOptions));
    } catch {
      // ignore
    }
  }, [giftOptions, hydrated]);

  const addToCart = (item: Omit<CartItem, "key">, openDrawer = true) => {
    const key = `${item.productId}::${item.finish}::${item.sizeLabel}::${item.customNote}`;
    setCart((prev) => {
      const existing = prev.find((c) => c.key === key);
      if (existing) {
        return prev.map((c) =>
          c.key === key ? { ...c, quantity: c.quantity + item.quantity } : c
        );
      }
      return [...prev, { ...item, key }];
    });
    if (openDrawer) setBagOpen(true);
  };

  const updateQuantity = (key: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(key);
      return;
    }
    setCart((prev) =>
      prev.map((c) => (c.key === key ? { ...c, quantity } : c))
    );
  };

  const removeFromCart = (key: string) => {
    setCart((prev) => prev.filter((c) => c.key !== key));
  };

  const clearCart = () => {
    setCart([]);
    setGiftOptions(defaultGift);
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (acc, item) => acc + item.unitPrice * item.quantity,
    0
  );

  return (
    <StoreContext.Provider
      value={{
        cart,
        giftOptions,
        settings,
        isBagOpen,
        isSearchOpen,
        setBagOpen,
        setSearchOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        setGiftOptions,
        cartCount,
        cartSubtotal,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
