"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { CartItem, GiftOptions, Product, StoreSettings } from "@/types";

export interface UserAccount {
  name: string;
  email: string;
  isClubMember: boolean;
}

export type ActiveModal =
  | null
  | "signin"
  | "register"
  | "newsletter"
  | "wishlist";

interface StoreContextType {
  cart: CartItem[];
  giftOptions: GiftOptions;
  settings: StoreSettings;
  wishlist: Product[];
  recentlyViewed: Product[];
  userAccount: UserAccount | null;
  activeModal: ActiveModal;
  isBagOpen: boolean;
  isSearchOpen: boolean;
  setBagOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setActiveModal: (modal: ActiveModal) => void;
  addToCart: (item: Omit<CartItem, "key">, openDrawer?: boolean) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  setGiftOptions: React.Dispatch<React.SetStateAction<GiftOptions>>;
  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: number) => boolean;
  recordRecentlyViewed: (product: Product) => void;
  signInAccount: (account: UserAccount) => void;
  signOutAccount: () => void;
  cartCount: number;
  cartSubtotal: number;
}

const defaultSettings: StoreSettings = {
  brandName: "ShobDeal",
  announcementText:
    "Nationwide Delivery Across Bangladesh · Bespoke Framing & Curated Gifting",
  promoStripText: "Join The ShobDeal Edit for seasonal releases & guides",
  whatsappNumber: "+8801711000000",
  supportEmail: "info.shobdeal@gmail.com",
  storeAddress: "South Banasree, Block-G, Dhaka 1219, Bangladesh",
  dhakaShippingFee: 100,
  outsideShippingFee: 150,
  giftWrapFee: 60,
};

const defaultGift: GiftOptions = {
  isGift: false,
  giftWrapColor: "Heritage Teal",
  giftOccasion: "Nikah",
  giftMessage: "",
  hidePrice: false,
};

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [giftOptions, setGiftOptions] = useState<GiftOptions>(defaultGift);
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);
  const [userAccount, setUserAccount] = useState<UserAccount | null>(null);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [isBagOpen, setBagOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("shobdeal_cart");
      if (savedCart) setCart(JSON.parse(savedCart));
      const savedGift = localStorage.getItem("shobdeal_gift");
      if (savedGift) setGiftOptions(JSON.parse(savedGift));
      const savedWish = localStorage.getItem("shobdeal_wishlist");
      if (savedWish) setWishlist(JSON.parse(savedWish));
      const savedRecent = localStorage.getItem("shobdeal_recent");
      if (savedRecent) setRecentlyViewed(JSON.parse(savedRecent));
      const savedAcct = localStorage.getItem("shobdeal_account");
      if (savedAcct) setUserAccount(JSON.parse(savedAcct));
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
    } catch {}
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("shobdeal_gift", JSON.stringify(giftOptions));
    } catch {}
  }, [giftOptions, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("shobdeal_wishlist", JSON.stringify(wishlist));
    } catch {}
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("shobdeal_recent", JSON.stringify(recentlyViewed));
    } catch {}
  }, [recentlyViewed, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (userAccount) {
        localStorage.setItem("shobdeal_account", JSON.stringify(userAccount));
      } else {
        localStorage.removeItem("shobdeal_account");
      }
    } catch {}
  }, [userAccount, hydrated]);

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

  const toggleWishlist = (product: Product) => {
    setWishlist((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        return prev.filter((p) => p.id !== product.id);
      }
      return [product, ...prev];
    });
  };

  const isInWishlist = (productId: number) =>
    wishlist.some((p) => p.id === productId);

  const recordRecentlyViewed = (product: Product) => {
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((p) => p.id !== product.id);
      return [product, ...filtered].slice(0, 6);
    });
  };

  const signInAccount = (account: UserAccount) => setUserAccount(account);
  const signOutAccount = () => setUserAccount(null);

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
        wishlist,
        recentlyViewed,
        userAccount,
        activeModal,
        isBagOpen,
        isSearchOpen,
        setBagOpen,
        setSearchOpen,
        setActiveModal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        setGiftOptions,
        toggleWishlist,
        isInWishlist,
        recordRecentlyViewed,
        signInAccount,
        signOutAccount,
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
