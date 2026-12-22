"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  Gift,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { api, formatBDT } from "@/lib/api";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/types";

const WRAP_COLORS = [
  { name: "Heritage Teal", hex: "#29453F" },
  { name: "Oxblood Burgundy", hex: "#643940" },
  { name: "Chalk Ivory", hex: "#F2EEE6" },
  { name: "Soft Black", hex: "#242321" },
];

const OCCASIONS = [
  "Nikah",
  "Eid",
  "Ramadan",
  "Housewarming",
  "Anniversary",
  "Birthday",
];

const FINISH_COLOR_MAP: Record<string, string> = {
  "Natural Wood": "#C9A57B",
  Black: "#242321",
  White: "#F2EEE6",
  Walnut: "#5C3D28",
  "Forest Teal Box": "#29453F",
  "Matte Black Box": "#242321",
  "Forest Teal & Black": "#29453F",
  "Warm Espresso & Kraft": "#7A5438",
  "Natural Wood & Walnut Mix": "#8D6242",
  "All Matte Black": "#242321",
  "All Natural Oak": "#C9A57B",
};

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const {
    addToCart,
    giftOptions,
    setGiftOptions,
    settings,
    toggleWishlist,
    isInWishlist,
    recordRecentlyViewed,
    recentlyViewed,
  } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedFinish, setSelectedFinish] = useState("");
  const [selectedSizeIdx, setSelectedSizeIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [customNote, setCustomNote] = useState("");
  const [openAccordion, setOpenAccordion] = useState<string>("specs");

  useEffect(() => {
    if (!params?.slug) return;
    setLoading(true);
    api
      .getProductBySlug(params.slug)
      .then((res) => {
        setProduct(res.product);
        setRelated(res.related);
        setSelectedFinish(res.product.finishes?.[0] || "Natural Wood");
        setSelectedSizeIdx(0);
        setActiveImage(0);
        recordRecentlyViewed(res.product);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params?.slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7 aspect-[4/5] bg-[#EAE4D8] animate-pulse" />
        <div className="lg:col-span-5 space-y-4">
          <div className="h-8 w-3/4 bg-[#EAE4D8] animate-pulse" />
          <div className="h-6 w-1/3 bg-[#EAE4D8] animate-pulse" />
          <div className="h-32 bg-[#EAE4D8] animate-pulse" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-serif text-3xl text-[#242321]">
          Edition Not Found
        </h1>
        <p className="mt-2 text-sm text-[#57544f]">
          This piece may have been archived or moved.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block bg-[#29453F] text-[#F2EEE6] px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em]"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const images =
    product.images && product.images.length > 0
      ? product.images
      : ["/images/shobdeal/cover-gallery.jpg"];
  const activeSize = product.sizes?.[selectedSizeIdx];
  const livePrice = activeSize?.price || product.basePrice;
  const compareAt =
    product.compareAtPrice > livePrice ? product.compareAtPrice : 0;
  const saved = isInWishlist(product.id);

  const handleAdd = (goCheckout = false) => {
    addToCart(
      {
        productId: product.id,
        slug: product.slug,
        title: product.title,
        imageUrl: images[0],
        finish: selectedFinish || "Standard",
        sizeLabel: activeSize?.label || "Standard",
        unitPrice: livePrice,
        quantity,
        customNote,
      },
      !goCheckout
    );
    if (goCheckout) {
      router.push("/checkout");
    }
  };

  const whatsappText = encodeURIComponent(
    `Hello ShobDeal! I would like to order:\n• Product: ${product.title} (${product.sku})\n• Finish: ${selectedFinish}\n• Size: ${activeSize?.label || "Standard"}\n• Qty: ${quantity}\n• Price: BDT ${livePrice * quantity}${
      customNote ? `\n• Personalization: ${customNote}` : ""
    }${
      giftOptions.isGift
        ? `\n• Gift Wrap: ${giftOptions.giftWrapColor} (${giftOptions.giftOccasion})`
        : ""
    }`
  );
  const cleanPhone = (settings.whatsappNumber || "+8801711000000").replace(
    /[^\d]/g,
    ""
  );

  const otherRecentlyViewed = recentlyViewed
    .filter((rv) => rv.id !== product.id)
    .slice(0, 4);

  return (
    <div className="bg-[#F2EEE6] text-[#242321]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 pt-6 pb-20">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#57544f] mb-6">
          <Link href="/" className="hover:text-[#242321]">
            Home
          </Link>
          <span>/</span>
          <Link
            href={`/shop?category=${product.categorySlug}`}
            className="hover:text-[#242321]"
          >
            {product.categoryName || product.categorySlug}
          </Link>
          <span>/</span>
          <span className="text-[#242321] font-medium truncate">
            {product.title}
          </span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Left: Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#EAE4D8] border border-[#242321]/10">
              <img
                src={images[activeImage]}
                alt={product.title}
                className="h-full w-full object-cover"
              />
              {product.badge && (
                <span className="absolute top-4 left-4 bg-[#643940] text-[#F2EEE6] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]">
                  {product.badge}
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`h-24 w-20 shrink-0 overflow-hidden border-2 transition-all cursor-pointer ${
                      activeImage === idx
                        ? "border-[#29453F]"
                        : "border-transparent opacity-65 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`View ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Configurator */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-[#57544f]">
                <span>{product.categoryName || "ShobDeal Edition"}</span>
                <span>SKU: {product.sku}</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl text-[#242321] mt-2 leading-tight">
                {product.title}
              </h1>
              <p className="mt-1.5 text-sm text-[#57544f]">
                {product.subtitle}
              </p>

              <div className="mt-5 flex items-baseline gap-3">
                <span className="text-2xl font-semibold text-[#29453F]">
                  {formatBDT(livePrice)}
                </span>
                {compareAt > 0 && (
                  <>
                    <span className="text-base text-[#57544f]/75 line-through">
                      {formatBDT(compareAt)}
                    </span>
                    <span className="bg-[#643940] text-[#F2EEE6] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em]">
                      Save {formatBDT(compareAt - livePrice)}
                    </span>
                  </>
                )}
              </div>
            </div>

            <p className="text-sm text-[#242321]/85 leading-relaxed border-t border-[#242321]/14 pt-5">
              {product.description}
            </p>

            {/* Finish Selector */}
            {product.finishes && product.finishes.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold uppercase tracking-[0.14em] text-[#242321]">
                    Frame / Box Finish
                  </span>
                  <span className="text-[#57544f]">{selectedFinish}</span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {product.finishes.map((finish) => {
                    const active = selectedFinish === finish;
                    return (
                      <button
                        key={finish}
                        type="button"
                        onClick={() => setSelectedFinish(finish)}
                        className={`inline-flex items-center gap-2 border px-3.5 py-2 text-xs font-medium transition-all cursor-pointer ${
                          active
                            ? "border-[#29453F] bg-[#29453F] text-[#F2EEE6]"
                            : "border-[#242321]/20 bg-white text-[#242321] hover:border-[#242321]"
                        }`}
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-[#242321]/25"
                          style={{
                            backgroundColor:
                              FINISH_COLOR_MAP[finish] || "#8D6242",
                          }}
                        />
                        {finish}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size / Tier Selector */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold uppercase tracking-[0.14em] text-[#242321]">
                    Dimensions / Edition Tier
                  </span>
                  <Link
                    href="/corporate"
                    className="text-[11px] text-[#29453F] underline"
                  >
                    Need a custom size?
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {product.sizes.map((sz, idx) => {
                    const active = selectedSizeIdx === idx;
                    return (
                      <button
                        key={sz.label}
                        type="button"
                        onClick={() => setSelectedSizeIdx(idx)}
                        className={`flex items-center justify-between border px-3.5 py-2.5 text-xs transition-all cursor-pointer ${
                          active
                            ? "border-[#242321] bg-[#242321] text-[#F2EEE6]"
                            : "border-[#242321]/20 bg-white text-[#242321] hover:border-[#242321]"
                        }`}
                      >
                        <span className="font-medium">{sz.label}</span>
                        <span
                          className={
                            active ? "text-[#F2EEE6]/85" : "text-[#57544f]"
                          }
                        >
                          {formatBDT(sz.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Optional Personalization */}
            {product.isCustomizable && (
              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#242321]">
                  <Sparkles className="h-3.5 w-3.5 text-[#29453F]" />
                  Personalization Note (Optional)
                </label>
                <input
                  type="text"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="e.g., Names, date, or custom engraving instruction"
                  className="w-full border border-[#242321]/20 bg-white px-3.5 py-2.5 text-xs text-[#242321] placeholder:text-[#57544f]/60 focus:border-[#29453F] focus:outline-none"
                />
              </div>
            )}

            {/* "This is a gift" Interactive Toggle */}
            <div className="border border-[#242321]/15 bg-[#EAE4D8] p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Gift className="h-4 w-4 text-[#29453F]" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#242321]">
                      This is a gift
                    </p>
                    <p className="text-[11px] text-[#57544f]">
                      Add satin ribbon wrap, occasion card &amp; price-free
                      slip (+{formatBDT(settings.giftWrapFee || 60)})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={giftOptions.isGift}
                  onClick={() =>
                    setGiftOptions((prev) => ({
                      ...prev,
                      isGift: !prev.isGift,
                    }))
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                    giftOptions.isGift ? "bg-[#29453F]" : "bg-[#242321]/25"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[#F2EEE6] shadow transition ${
                      giftOptions.isGift ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              <AnimatePresence>
                {giftOptions.isGift && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 pt-4 border-t border-[#242321]/15 space-y-4">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#242321] mb-2">
                          Gift Wrap Color: {giftOptions.giftWrapColor}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {WRAP_COLORS.map((wc) => {
                            const selected =
                              giftOptions.giftWrapColor === wc.name;
                            return (
                              <button
                                key={wc.name}
                                type="button"
                                onClick={() =>
                                  setGiftOptions((p) => ({
                                    ...p,
                                    giftWrapColor: wc.name,
                                  }))
                                }
                                title={wc.name}
                                className={`h-7 w-7 rounded-full border-2 flex items-center justify-center cursor-pointer transition-transform ${
                                  selected
                                    ? "border-[#242321] scale-110"
                                    : "border-[#242321]/20"
                                }`}
                                style={{ backgroundColor: wc.hex }}
                              >
                                {selected && (
                                  <Check
                                    className={`h-3.5 w-3.5 ${
                                      wc.name === "Chalk Ivory"
                                        ? "text-[#242321]"
                                        : "text-[#F2EEE6]"
                                    }`}
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#242321] mb-2">
                          Occasion
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {OCCASIONS.map((occ) => (
                            <button
                              key={occ}
                              type="button"
                              onClick={() =>
                                setGiftOptions((p) => ({
                                  ...p,
                                  giftOccasion: occ,
                                }))
                              }
                              className={`px-3 py-1 text-[11px] font-medium border cursor-pointer transition-colors ${
                                giftOptions.giftOccasion === occ
                                  ? "border-[#29453F] bg-[#29453F] text-[#F2EEE6]"
                                  : "border-[#242321]/20 bg-white text-[#242321]"
                              }`}
                            >
                              {occ}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <textarea
                          rows={2}
                          value={giftOptions.giftMessage}
                          onChange={(e) =>
                            setGiftOptions((p) => ({
                              ...p,
                              giftMessage: e.target.value,
                            }))
                          }
                          placeholder="Write your personalized gift card message..."
                          className="w-full border border-[#242321]/20 bg-white px-3 py-2 text-xs text-[#242321] focus:border-[#29453F] focus:outline-none"
                        />
                      </div>

                      <label className="flex items-center gap-2 text-xs text-[#242321] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={giftOptions.hidePrice}
                          onChange={(e) =>
                            setGiftOptions((p) => ({
                              ...p,
                              hidePrice: e.target.checked,
                            }))
                          }
                          className="accent-[#29453F]"
                        />
                        Hide price from recipient packing slip
                      </label>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* CTAs + Wishlist */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-[#242321]/25 bg-white h-12">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3.5 h-full hover:bg-[#EAE4D8] cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="px-4 text-sm font-semibold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="px-3.5 h-full hover:bg-[#EAE4D8] cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleAdd(false)}
                  className="flex-1 h-12 bg-[#29453F] hover:bg-[#1e3530] text-[#F2EEE6] text-xs font-semibold uppercase tracking-[0.2em] transition-colors cursor-pointer"
                >
                  Add to Bag · {formatBDT(livePrice * quantity)}
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  aria-label="Add to Wishlist"
                  className={`h-12 w-12 shrink-0 border flex items-center justify-center transition-colors cursor-pointer ${
                    saved
                      ? "border-[#643940] bg-[#643940] text-[#F2EEE6]"
                      : "border-[#242321]/25 bg-white text-[#242321] hover:border-[#643940]"
                  }`}
                >
                  <Heart className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleAdd(true)}
                  className="h-11 bg-[#242321] hover:bg-[#29453F] text-[#F2EEE6] text-xs font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer"
                >
                  Buy It Now
                </button>

                <a
                  href={`https://wa.me/${cleanPhone}?text=${whatsappText}`}
                  target="_blank"
                  rel="noreferrer"
                  className="h-11 inline-flex items-center justify-center gap-2 border border-[#29453F] text-[#29453F] hover:bg-[#29453F] hover:text-[#F2EEE6] text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  Order via WhatsApp
                </a>
              </div>
            </div>

            {/* Delivery & Guarantee */}
            <div className="grid grid-cols-2 gap-3 pt-2 text-[11px] text-[#57544f]">
              <div className="flex items-start gap-2">
                <Truck className="h-4 w-4 text-[#29453F] shrink-0 mt-0.5" />
                <span>
                  24–72h Delivery: ৳ {settings.dhakaShippingFee} Dhaka, ৳{" "}
                  {settings.outsideShippingFee} Nationwide
                </span>
              </div>
              <div className="flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 text-[#29453F] shrink-0 mt-0.5" />
                <span>Cash on Delivery, bKash &amp; 14-day Glass Guarantee</span>
              </div>
            </div>

            {/* Accordions */}
            <div className="border-t border-[#242321]/14 divide-y divide-[#242321]/14 pt-2">
              {[
                {
                  id: "specs",
                  title: "Craftsmanship & Specifications",
                  content: (
                    <ul className="space-y-1.5 text-xs text-[#57544f] list-disc pl-4">
                      {product.specs.map((sp, i) => (
                        <li key={i}>{sp}</li>
                      ))}
                    </ul>
                  ),
                },
                {
                  id: "shipping",
                  title: "Delivery & Protective Packaging",
                  content: (
                    <p className="text-xs text-[#57544f] leading-relaxed">
                      Every glass frame is corner-guarded with high-density foam
                      and double-corrugated kraft wrap. Inside Dhaka arrives
                      within 24–48 hours; nationwide couriers arrive in 48–72
                      hours. Any transit glass damage is replaced free of
                      charge.
                    </p>
                  ),
                },
                {
                  id: "custom",
                  title: "Corporate & Custom Dimensions",
                  content: (
                    <p className="text-xs text-[#57544f] leading-relaxed">
                      Planning corporate gifts or custom sizing? Visit our{" "}
                      <Link
                        href="/corporate"
                        className="text-[#29453F] underline font-medium"
                      >
                        Corporate Gifting
                      </Link>{" "}
                      page to submit a brief.
                    </p>
                  ),
                },
              ].map((acc) => (
                <div key={acc.id} className="py-3.5">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenAccordion(openAccordion === acc.id ? "" : acc.id)
                    }
                    className="flex w-full items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-[#242321] cursor-pointer"
                  >
                    <span>{acc.title}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        openAccordion === acc.id ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {openAccordion === acc.id && (
                    <div className="mt-3">{acc.content}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Pairs Well With */}
        {related.length > 0 && (
          <section className="mt-20 pt-14 border-t border-[#242321]/14">
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#29453F]">
                  Curated Pairings
                </p>
                <h2 className="font-serif text-3xl text-[#242321] mt-1">
                  Pairs Well With
                </h2>
              </div>
              <Link
                href="/shop"
                className="text-xs font-semibold uppercase tracking-[0.16em] text-[#29453F] underline"
              >
                View All
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {related.map((rp, i) => (
                <ProductCard key={rp.id} product={rp} index={i} />
              ))}
            </div>
          </section>
        )}

        {/* Recently Viewed */}
        {otherRecentlyViewed.length > 0 && (
          <section className="mt-16 pt-12 border-t border-[#242321]/14">
            <div className="mb-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#643940]">
                Your History
              </p>
              <h2 className="font-serif text-3xl text-[#242321] mt-1">
                Recently Viewed
              </h2>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {otherRecentlyViewed.map((rv, i) => (
                <ProductCard key={rv.id} product={rv} index={i} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
