"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Gift, Sparkles } from "lucide-react";
import { api, formatBDT } from "@/lib/api";
import { useStore } from "@/context/StoreContext";
import type { Product } from "@/types";

const BOX_STYLES = [
  { id: "Heritage Teal Rigid Box", color: "#29453F", fee: 0 },
  { id: "Oxblood Keepsake Box", color: "#643940", fee: 120 },
  { id: "Soft Black Matte Box", color: "#242321", fee: 0 },
];

const GIFT_CARD_AMOUNTS = [1000, 2000, 3500, 5000];

function BuildYourOwnContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "gift-box";

  const { addToCart, setGiftOptions } = useStore();
  const [tab, setTab] = useState(initialTab);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedBox, setSelectedBox] = useState(BOX_STYLES[0].id);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(
    null
  );
  const [occasion, setOccasion] = useState("Eid");
  const [cardMessage, setCardMessage] = useState("");
  const [giftCardAmount, setGiftCardAmount] = useState(2000);
  const [recipientEmail, setRecipientEmail] = useState("");

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(t);
  }, [searchParams]);

  useEffect(() => {
    api
      .getProducts()
      .then((res) => {
        setProducts(res);
        if (res.length > 0) setSelectedProductId(res[0].id);
      })
      .catch(() => {});
  }, []);

  const selectedProduct =
    products.find((p) => p.id === selectedProductId) || products[0];
  const boxExtra = BOX_STYLES.find((b) => b.id === selectedBox)?.fee || 0;

  const handleAddCustomBox = () => {
    if (!selectedProduct) return;
    setGiftOptions((prev) => ({
      ...prev,
      isGift: true,
      giftWrapColor: selectedBox,
      giftOccasion: occasion,
      giftMessage: cardMessage,
    }));
    addToCart({
      productId: selectedProduct.id,
      slug: selectedProduct.slug,
      title: `${
        tab === "chocolate-box" ? "Custom Chocolate & Gift" : "Custom Gift Box"
      }: ${selectedProduct.title}`,
      imageUrl:
        selectedProduct.images?.[0] || "/images/curated/corporate-hamper.jpg",
      finish: selectedBox,
      sizeLabel: selectedProduct.sizes?.[0]?.label || "Standard",
      unitPrice:
        (selectedProduct.sizes?.[0]?.price || selectedProduct.basePrice) +
        boxExtra,
      quantity: 1,
      customNote: `${occasion}${cardMessage ? ` · ${cardMessage}` : ""}`,
    });
  };

  const handleAddGiftCard = () => {
    const fallbackProd = products[0];
    if (!fallbackProd) return;
    addToCart({
      productId: fallbackProd.id,
      slug: fallbackProd.slug,
      title: `ShobDeal Digital & Printed Gift Card (${formatBDT(
        giftCardAmount
      )})`,
      imageUrl: "/images/shobdeal/corporate-gift-diary.jpg",
      finish: selectedBox,
      sizeLabel: formatBDT(giftCardAmount),
      unitPrice: giftCardAmount,
      quantity: 1,
      customNote: recipientEmail
        ? `Recipient: ${recipientEmail}`
        : "ShobDeal Gift Voucher",
    });
  };

  return (
    <div className="bg-[#F2EEE6] text-[#242321]">
      <section className="border-b border-[#242321]/14 py-14 px-4 sm:px-8 text-center">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#643940] font-semibold">
          Bespoke Curation
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl text-[#242321] mt-2">
          Build Your Own
        </h1>
        <p className="mt-3 max-w-xl mx-auto text-sm text-[#57544f]">
          Select your rigid box palette, personalize your centerpiece item, and
          add handwritten gift presentation.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-2.5">
          {[
            { id: "gift-box", label: "Create Your Own Gift Box" },
            { id: "chocolate-box", label: "Create Your Own Chocolate Box" },
            { id: "gift-cards", label: "Gift Cards" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer transition-colors ${
                tab === t.id
                  ? "bg-[#29453F] text-[#F2EEE6]"
                  : "bg-[#EAE4D8] text-[#242321] hover:bg-[#29453F]/15"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 sm:px-8 py-14">
        {tab === "gift-cards" ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center bg-[#EAE4D8] border border-[#242321]/14 p-8 sm:p-12">
            <div className="aspect-[4/3] overflow-hidden bg-[#29453F]">
              <img
                src="/images/shobdeal/corporate-gift-diary.jpg"
                alt="ShobDeal Gift Card"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="space-y-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#643940] font-semibold">
                  Gift Voucher
                </p>
                <h2 className="font-serif text-3xl text-[#242321] mt-1">
                  ShobDeal Gift Card
                </h2>
                <p className="mt-2 text-xs text-[#57544f]">
                  Let them choose their preferred frame finish, dimension, or
                  keepsake hamper.
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] mb-2">
                  Select Value (BDT)
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {GIFT_CARD_AMOUNTS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setGiftCardAmount(amt)}
                      className={`py-2.5 text-xs font-semibold border cursor-pointer ${
                        giftCardAmount === amt
                          ? "bg-[#29453F] border-[#29453F] text-[#F2EEE6]"
                          : "bg-white border-[#242321]/20 text-[#242321]"
                      }`}
                    >
                      {formatBDT(amt)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.14em] mb-1.5">
                  Recipient Email (Optional)
                </label>
                <input
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="recipient@example.com"
                  className="w-full bg-white border border-[#242321]/20 px-3.5 py-2.5 text-sm"
                />
              </div>

              <button
                type="button"
                onClick={handleAddGiftCard}
                className="w-full bg-[#29453F] hover:bg-[#1e3530] text-[#F2EEE6] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer"
              >
                Add Gift Card · {formatBDT(giftCardAmount)}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 space-y-8">
              {/* Step 1: Box Finish */}
              <div>
                <h2 className="font-serif text-2xl text-[#242321] mb-4">
                  1. Choose Your Box Presentation
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {BOX_STYLES.map((b) => {
                    const active = selectedBox === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setSelectedBox(b.id)}
                        className={`p-4 border text-left cursor-pointer transition-colors ${
                          active
                            ? "border-[#29453F] bg-[#EAE4D8]"
                            : "border-[#242321]/15 bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span
                            className="h-5 w-5 rounded-full"
                            style={{ backgroundColor: b.color }}
                          />
                          {active && (
                            <Check className="h-4 w-4 text-[#29453F]" />
                          )}
                        </div>
                        <p className="text-xs font-semibold text-[#242321]">
                          {b.id}
                        </p>
                        <p className="text-[11px] text-[#57544f] mt-0.5">
                          {b.fee > 0 ? `+${formatBDT(b.fee)}` : "Included"}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Centerpiece Selection */}
              <div>
                <h2 className="font-serif text-2xl text-[#242321] mb-4">
                  2. Select Your Centerpiece Edition
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {products.slice(0, 6).map((p) => {
                    const active = selectedProduct?.id === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedProductId(p.id)}
                        className={`flex items-center gap-3 p-3 border text-left cursor-pointer ${
                          active
                            ? "border-[#29453F] bg-[#EAE4D8]"
                            : "border-[#242321]/15 bg-white"
                        }`}
                      >
                        <img
                          src={
                            p.images?.[0] ||
                            "/images/shobdeal/cover-gallery.jpg"
                          }
                          alt={p.title}
                          className="h-14 w-12 object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-[#242321] truncate">
                            {p.title}
                          </p>
                          <p className="text-xs font-semibold text-[#29453F] mt-0.5">
                            {formatBDT(p.basePrice)}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Occasion & Message */}
              <div className="space-y-4">
                <h2 className="font-serif text-2xl text-[#242321]">
                  3. Occasion &amp; Handwritten Note
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#57544f] mb-1">
                      Occasion
                    </label>
                    <select
                      value={occasion}
                      onChange={(e) => setOccasion(e.target.value)}
                      className="w-full border border-[#242321]/20 bg-white px-3 py-2.5 text-xs"
                    >
                      {[
                        "Eid",
                        "Ramadan",
                        "Nikah & Wedding",
                        "Birthday",
                        "Anniversary",
                        "Housewarming",
                        "Corporate Appreciation",
                      ].map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#57544f] mb-1">
                      Gift Card Message
                    </label>
                    <input
                      type="text"
                      value={cardMessage}
                      onChange={(e) => setCardMessage(e.target.value)}
                      placeholder="Write your personalized message..."
                      className="w-full border border-[#242321]/20 bg-white px-3 py-2.5 text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Summary Panel */}
            <div className="lg:col-span-5">
              <div className="bg-[#EAE4D8] border border-[#242321]/14 p-7 sticky top-28 space-y-5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#643940]">
                  <Gift className="h-4 w-4" />
                  Your Custom Box Summary
                </div>

                {selectedProduct && (
                  <>
                    <div className="aspect-[4/3] overflow-hidden bg-white">
                      <img
                        src={
                          selectedProduct.images?.[0] ||
                          "/images/curated/corporate-hamper.jpg"
                        }
                        alt={selectedProduct.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="space-y-1.5 text-xs border-b border-[#242321]/14 pb-4">
                      <p className="font-serif text-2xl text-[#242321]">
                        {selectedProduct.title}
                      </p>
                      <p className="text-[#57544f]">Box: {selectedBox}</p>
                      <p className="text-[#57544f]">Occasion: {occasion}</p>
                    </div>
                    <div className="flex items-center justify-between text-base font-semibold">
                      <span>Estimated Total</span>
                      <span className="text-[#29453F]">
                        {formatBDT(selectedProduct.basePrice + boxExtra)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddCustomBox}
                      className="w-full bg-[#29453F] hover:bg-[#1e3530] text-[#F2EEE6] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer"
                    >
                      Add Custom Box to Bag
                    </button>
                  </>
                )}

                <div className="pt-2 text-center">
                  <Link
                    href="/journal/gift-presentation-guide"
                    className="inline-flex items-center gap-1.5 font-serif italic text-sm text-[#29453F] underline"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Read Box Builder Guide
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default function BuildYourOwnPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-8 py-20 text-xs text-[#57544f]">
          Loading custom box builder...
        </div>
      }
    >
      <BuildYourOwnContent />
    </Suspense>
  );
}
