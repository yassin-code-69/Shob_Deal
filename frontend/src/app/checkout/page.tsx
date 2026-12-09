"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Gift, Lock, ShoppingBag, Truck } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { api, formatBDT } from "@/lib/api";
import type { Order } from "@/types";

export default function CheckoutPage() {
  const {
    cart,
    cartSubtotal,
    giftOptions,
    setGiftOptions,
    settings,
    clearCart,
  } = useStore();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Dhaka");
  const [deliveryZone, setDeliveryZone] = useState("inside_dhaka");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const giftWrapFee = giftOptions.isGift ? settings.giftWrapFee || 60 : 0;
  const shippingFee =
    deliveryZone === "inside_dhaka"
      ? settings.dhakaShippingFee || 100
      : settings.outsideShippingFee || 150;
  const grandTotal = cartSubtotal + giftWrapFee + shippingFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (cart.length === 0) {
      setError("Your bag is empty.");
      return;
    }
    setSubmitting(true);
    try {
      const order = await api.createOrder({
        customerName,
        customerPhone,
        customerEmail,
        address,
        city,
        deliveryZone,
        paymentMethod,
        isGift: giftOptions.isGift,
        giftWrapColor: giftOptions.giftWrapColor,
        giftOccasion: giftOptions.giftOccasion,
        giftMessage: giftOptions.giftMessage,
        hidePrice: giftOptions.hidePrice,
        notes,
        items: cart.map((c) => ({
          productId: c.productId,
          finish: c.finish,
          sizeLabel: c.sizeLabel,
          quantity: c.quantity,
          customNote: c.customNote,
        })),
      });
      setConfirmedOrder(order);
      clearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to place order");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 sm:px-8 py-16">
        <div className="border border-[#e6e4df] bg-[#faf9f7] p-8 sm:p-12 text-center">
          <div className="mx-auto h-14 w-14 rounded-full bg-[#173530] text-white flex items-center justify-center mb-5">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#173530]">
            Order Confirmed
          </p>
          <h1 className="font-serif text-4xl text-[#0a0a0a] mt-2">
            Thank You, {confirmedOrder.customerName}
          </h1>
          <p className="mt-3 text-sm text-[#5c5c58]">
            Your ShobDeal order reference is{" "}
            <strong className="text-[#0a0a0a] font-mono">
              {confirmedOrder.orderCode}
            </strong>
            . Our Dhaka studio team will confirm dispatch shortly.
          </p>

          <div className="mt-8 border-t border-b border-[#e6e4df] py-5 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-[#6d6b66]">Order Total</span>
              <span className="font-semibold text-[#0a0a0a]">
                {formatBDT(confirmedOrder.total)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6d6b66]">Payment Method</span>
              <span className="uppercase font-medium">
                {confirmedOrder.paymentMethod}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6d6b66]">Delivery Address</span>
              <span className="text-right">
                {confirmedOrder.address}, {confirmedOrder.city}
              </span>
            </div>
            {confirmedOrder.isGift && (
              <div className="flex justify-between text-[#173530]">
                <span>Gift Wrap</span>
                <span>
                  {confirmedOrder.giftWrapColor} · {confirmedOrder.giftOccasion}
                </span>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href={`/track-order?code=${confirmedOrder.orderCode}`}
              className="bg-[#173530] text-white px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em]"
            >
              Track Order Status
            </Link>
            <Link
              href="/shop"
              className="border border-[#0a0a0a] text-[#0a0a0a] px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-8 py-12">
      <div className="border-b border-[#e6e4df] pb-6 mb-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#173530]">
          Express Checkout
        </p>
        <h1 className="font-serif text-4xl text-[#0a0a0a] mt-1">
          Complete Your Order
        </h1>
      </div>

      {cart.length === 0 ? (
        <div className="border border-[#e6e4df] bg-[#faf9f7] py-16 text-center">
          <ShoppingBag className="h-8 w-8 text-[#173530] mx-auto mb-3" />
          <p className="font-serif text-2xl">Your bag is empty</p>
          <Link
            href="/shop"
            className="mt-5 inline-block bg-[#173530] text-white px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em]"
          >
            Browse Editions
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10"
        >
          {/* Left Form */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0a0a0a]">
                1. Recipient &amp; Delivery Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#5c5c58] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g., Tahmidul Islam"
                    className="w-full border border-[#dcdad4] px-3.5 py-2.5 text-sm focus:border-[#173530] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5c5c58] mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="w-full border border-[#dcdad4] px-3.5 py-2.5 text-sm focus:border-[#173530] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#5c5c58] mb-1.5">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full border border-[#dcdad4] px-3.5 py-2.5 text-sm focus:border-[#173530] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5c5c58] mb-1.5">
                    City / District *
                  </label>
                  <input
                    required
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full border border-[#dcdad4] px-3.5 py-2.5 text-sm focus:border-[#173530] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#5c5c58] mb-1.5">
                  Full Street Address *
                </label>
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House, Road, Block, Area..."
                  className="w-full border border-[#dcdad4] px-3.5 py-2.5 text-sm focus:border-[#173530] focus:outline-none"
                />
              </div>
            </div>

            {/* Delivery Zone */}
            <div className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0a0a0a]">
                2. Delivery Zone
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: "inside_dhaka",
                    label: "Inside Dhaka Metro (24–48h)",
                    fee: settings.dhakaShippingFee || 100,
                  },
                  {
                    id: "outside_dhaka",
                    label: "Outside Dhaka Nationwide (48–72h)",
                    fee: settings.outsideShippingFee || 150,
                  },
                ].map((zone) => (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setDeliveryZone(zone.id)}
                    className={`flex items-center justify-between border p-4 text-left cursor-pointer ${
                      deliveryZone === zone.id
                        ? "border-[#173530] bg-[#f5f0e8]/50"
                        : "border-[#dcdad4] bg-white"
                    }`}
                  >
                    <span className="text-xs font-medium text-[#0a0a0a]">
                      {zone.label}
                    </span>
                    <span className="text-xs font-semibold text-[#173530]">
                      {formatBDT(zone.fee)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Method */}
            <div className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0a0a0a]">
                3. Payment Method
              </h2>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: "cod", label: "Cash on Delivery" },
                  { id: "bkash", label: "bKash" },
                  { id: "nagad", label: "Nagad" },
                ].map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`border py-3 px-3 text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer ${
                      paymentMethod === pm.id
                        ? "border-[#0a0a0a] bg-[#0a0a0a] text-white"
                        : "border-[#dcdad4] bg-white text-[#0a0a0a]"
                    }`}
                  >
                    {pm.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Gift Presentation Toggle */}
            <div className="border border-[#dcdad4] bg-[#f5f0e8]/60 p-4 space-y-3">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#173530]">
                  <Gift className="h-4 w-4" />
                  Include Signature Gift Wrap &amp; Message (+
                  {formatBDT(settings.giftWrapFee || 60)})
                </span>
                <input
                  type="checkbox"
                  checked={giftOptions.isGift}
                  onChange={(e) =>
                    setGiftOptions((p) => ({ ...p, isGift: e.target.checked }))
                  }
                  className="h-4 w-4 accent-[#173530]"
                />
              </label>
              {giftOptions.isGift && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <input
                    type="text"
                    value={giftOptions.giftOccasion}
                    onChange={(e) =>
                      setGiftOptions((p) => ({
                        ...p,
                        giftOccasion: e.target.value,
                      }))
                    }
                    placeholder="Occasion (e.g., Nikah, Eid)"
                    className="border border-[#dcd3c1] bg-white px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={giftOptions.giftWrapColor}
                    onChange={(e) =>
                      setGiftOptions((p) => ({
                        ...p,
                        giftWrapColor: e.target.value,
                      }))
                    }
                    placeholder="Wrap Color"
                    className="border border-[#dcd3c1] bg-white px-3 py-2 text-xs"
                  />
                  <textarea
                    rows={2}
                    value={giftOptions.giftMessage}
                    onChange={(e) =>
                      setGiftOptions((p) => ({
                        ...p,
                        giftMessage: e.target.value,
                      }))
                    }
                    placeholder="Gift card message..."
                    className="sm:col-span-2 border border-[#dcd3c1] bg-white px-3 py-2 text-xs"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs text-[#5c5c58] mb-1.5">
                Order Instructions / Framing Notes (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any delivery timing or customization instructions..."
                className="w-full border border-[#dcdad4] px-3.5 py-2.5 text-sm focus:border-[#173530] focus:outline-none"
              />
            </div>

            {error && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-4 py-3">
                {error}
              </p>
            )}
          </div>

          {/* Right Summary */}
          <div className="lg:col-span-5">
            <div className="border border-[#e6e4df] bg-[#faf9f7] p-6 sm:p-8 sticky top-28 space-y-5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0a0a0a]">
                Order Summary
              </h2>

              <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div key={item.key} className="flex gap-3 text-xs">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-16 w-14 object-cover border border-[#e6e4df]"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-[#0a0a0a] truncate">
                        {item.title}
                      </p>
                      <p className="text-[#6d6b66] mt-0.5">
                        {item.finish} · {item.sizeLabel} × {item.quantity}
                      </p>
                      {item.customNote && (
                        <p className="text-[#173530] mt-0.5">
                          Note: {item.customNote}
                        </p>
                      )}
                    </div>
                    <span className="font-semibold text-[#0a0a0a]">
                      {formatBDT(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#e6e4df] pt-4 space-y-2 text-xs">
                <div className="flex justify-between text-[#5c5c58]">
                  <span>Subtotal</span>
                  <span>{formatBDT(cartSubtotal)}</span>
                </div>
                {giftOptions.isGift && (
                  <div className="flex justify-between text-[#173530]">
                    <span>Signature Gift Wrap</span>
                    <span>+{formatBDT(giftWrapFee)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#5c5c58]">
                  <span>Delivery Charge</span>
                  <span>{formatBDT(shippingFee)}</span>
                </div>
                <div className="flex justify-between text-base font-semibold text-[#0a0a0a] pt-3 border-t border-[#e6e4df]">
                  <span>Total Payable</span>
                  <span className="text-[#173530]">
                    {formatBDT(grandTotal)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#173530] hover:bg-[#102723] disabled:opacity-60 text-white py-4 text-xs font-semibold uppercase tracking-[0.2em] transition-colors cursor-pointer"
              >
                {submitting
                  ? "Confirming Order..."
                  : `Place Order · ${formatBDT(grandTotal)}`}
              </button>

              <div className="flex items-center justify-center gap-4 text-[11px] text-[#6d6b66]">
                <span className="inline-flex items-center gap-1">
                  <Lock className="h-3 w-3" /> Secure Order
                </span>
                <span className="inline-flex items-center gap-1">
                  <Truck className="h-3 w-3" /> Glass-Protected Transit
                </span>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
