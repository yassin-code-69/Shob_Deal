"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Gift, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatBDT } from "@/lib/api";

export function CartDrawer() {
  const {
    cart,
    giftOptions,
    settings,
    isBagOpen,
    setBagOpen,
    updateQuantity,
    removeFromCart,
    cartSubtotal,
  } = useStore();

  const wrapFee = giftOptions.isGift ? settings.giftWrapFee || 60 : 0;

  return (
    <AnimatePresence>
      {isBagOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setBagOpen(false)}
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#F2EEE6] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#242321]/15 px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4 text-[#29453F]" />
                <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#242321]">
                  Shopping Bag ({cart.reduce((a, b) => a + b.quantity, 0)})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                className="p-1.5 text-[#5c5c58] hover:text-[#0a0a0a] transition-colors cursor-pointer"
                aria-label="Close bag"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-16">
                  <div className="h-14 w-14 rounded-full bg-[#f6f5f2] flex items-center justify-center mb-4">
                    <ShoppingBag className="h-6 w-6 text-[#173530]" />
                  </div>
                  <p className="font-serif text-2xl text-[#0a0a0a]">
                    Your bag is currently empty
                  </p>
                  <p className="mt-2 max-w-xs text-xs text-[#6d6b66] leading-relaxed">
                    Explore our handcrafted wooden glass frames, Islamic
                    calligraphy editions, and bespoke gift hampers.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setBagOpen(false)}
                    className="mt-6 bg-[#29453F] text-[#F2EEE6] px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] hover:bg-[#1e3530] transition-colors"
                  >
                    Explore Shop
                  </Link>
                </div>
              ) : (
                <div className="space-y-5">
                  {cart.map((item) => (
                    <div
                      key={item.key}
                      className="flex gap-4 border-b border-[#efede8] pb-5"
                    >
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={() => setBagOpen(false)}
                        className="h-24 w-20 shrink-0 overflow-hidden bg-[#f6f5f2] border border-[#e6e4df]"
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/products/${item.slug}`}
                              onClick={() => setBagOpen(false)}
                              className="text-sm font-medium text-[#0a0a0a] hover:text-[#173530] leading-snug"
                            >
                              {item.title}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.key)}
                              className="text-[#9b9890] hover:text-red-600 transition-colors cursor-pointer"
                              aria-label="Remove item"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="mt-1 text-[11px] text-[#6d6b66]">
                            {item.finish} · {item.sizeLabel}
                          </p>
                          {item.customNote && (
                            <p className="mt-1 text-[11px] text-[#173530] bg-[#f5f0e8] px-2 py-0.5 inline-block">
                              Note: {item.customNote}
                            </p>
                          )}
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#dcdad4]">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.key, item.quantity - 1)
                              }
                              className="px-2.5 py-1 text-[#0a0a0a] hover:bg-[#f6f5f2] cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-3 text-xs font-medium">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.key, item.quantity + 1)
                              }
                              className="px-2.5 py-1 text-[#0a0a0a] hover:bg-[#f6f5f2] cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold text-[#0a0a0a]">
                            {formatBDT(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {giftOptions.isGift && (
                    <div className="flex items-start gap-2.5 bg-[#f5f0e8] border border-[#e5dccb] p-3.5 text-xs text-[#173530]">
                      <Gift className="h-4 w-4 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">
                          Gift Presentation Active (+{formatBDT(wrapFee)})
                        </p>
                        <p className="text-[11px] text-[#4e5955] mt-0.5">
                          Wrap: {giftOptions.giftWrapColor} · Occasion:{" "}
                          {giftOptions.giftOccasion}
                          {giftOptions.hidePrice ? " · Price Hidden" : ""}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="border-t border-[#e6e4df] bg-[#faf9f7] px-6 py-5 space-y-4">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#6d6b66]">
                    <span>Items Subtotal</span>
                    <span>{formatBDT(cartSubtotal)}</span>
                  </div>
                  {giftOptions.isGift && (
                    <div className="flex justify-between text-[#173530]">
                      <span>Signature Gift Wrap & Ribbon</span>
                      <span>+{formatBDT(wrapFee)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-semibold text-[#0a0a0a] pt-1.5 border-t border-[#e6e4df]">
                    <span>Estimated Subtotal</span>
                    <span>{formatBDT(cartSubtotal + wrapFee)}</span>
                  </div>
                  <p className="text-[11px] text-[#7c7972]">
                    Delivery calculated at checkout (৳ 100 Dhaka · ৳ 150
                    Nationwide).
                  </p>
                </div>

                <Link
                  href="/checkout"
                  onClick={() => setBagOpen(false)}
                  className="block w-full bg-[#29453F] hover:bg-[#1e3530] text-[#F2EEE6] text-center py-3.5 text-xs font-semibold uppercase tracking-[0.2em] transition-colors"
                >
                  Proceed to Checkout
                </Link>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
