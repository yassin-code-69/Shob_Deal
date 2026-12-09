"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  Gift,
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
  { name: "Forest Green", hex: "#173530" },
  { name: "Matte Black", hex: "#141414" },
  { name: "Khaki Linen", hex: "#B9A589" },
  { name: "Ivory Cream", hex: "#EFEBE2" },
  { name: "Terracotta", hex: "#B8845E" },
];

const OCCASIONS = [
  "Nikah",
  "Eid",
  "Corporate",
  "Housewarming",
  "Anniversary",
  "Birthday",
];

const FINISH_COLOR_MAP: Record<string, string> = {
  "Natural Wood": "#C9A57B",
  Black: "#141414",
  White: "#F4F3EF",
  Walnut: "#5C3D28",
  "Forest Teal Box": "#173530",
  "Matte Black Box": "#141414",
  "Forest Teal & Black": "#173530",
  "Warm Espresso & Kraft": "#7A5438",
  "Natural Wood & Walnut Mix": "#8D6242",
  "All Matte Black": "#141414",
  "All Natural Oak": "#C9A57B",
};

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { addToCart, giftOptions, setGiftOptions, settings } = useStore();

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
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [params?.slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7 aspect-[4/5] bg-[#f3f1ec] animate-pulse" />
        <div className="lg:col-span-5 space-y-4">
          <div className="h-8 w-3/4 bg-[#f3f1ec] animate-pulse" />
          <div className="h-6 w-1/3 bg-[#f3f1ec] animate-pulse" />
          <div className="h-32 bg-[#f3f1ec] animate-pulse" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-serif text-3xl text-[#0a0a0a]">
          Edition Not Found
        </h1>
        <p className="mt-2 text-sm text-[#6d6b66]">
          This piece may have been archived or moved.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block bg-[#173530] text-white px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em]"
        >
          Return to Catalog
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

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 pt-6 pb-20">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#6d6b66] mb-6">
          <Link href="/" className="hover:text-[#0a0a0a]">
            Home
          </Link>
          <span>/</span>
          <Link
            href={`/shop?category=${product.categorySlug}`}
            className="hover:text-[#0a0a0a]"
          >
            {product.categoryName || product.categorySlug}
          </Link>
          <span>/</span>
          <span className="text-[#0a0a0a] font-medium truncate">
            {product.title}
          </span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Left: Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#f6f5f2] border border-[#e6e4df]">
              <img
                src={images[activeImage]}
                alt={product.title}
                className="h-full w-full object-cover"
              />
              {product.badge && (
                <span className="absolute top-4 left-4 bg-[#173530] text-white px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]">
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
                        ? "border-[#173530]"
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

          {/* Right: Tactile Configurator & Gifting UX */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-[#6d6b66]">
                <span>{product.categoryName || "ShobDeal Edition"}</span>
                <span>SKU: {product.sku}</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl text-[#0a0a0a] mt-2 leading-tight">
                {product.title}
              </h1>
              <p className="mt-1.5 text-sm text-[#5c5c58]">
                {product.subtitle}
              </p>

              {/* Dynamic BDT Price */}
              <div className="mt-5 flex items-baseline gap-3">
                <span className="text-2xl font-semibold text-[#173530]">
                  {formatBDT(livePrice)}
                </span>
                {compareAt > 0 && (
                  <>
                    <span className="text-base text-[#9b9890] line-through">
                      {formatBDT(compareAt)}
                    </span>
                    <span className="bg-[#0a0a0a] text-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em]">
                      Save {formatBDT(compareAt - livePrice)}
                    </span>
                  </>
                )}
              </div>
            </div>

            <p className="text-sm text-[#4a4945] leading-relaxed border-t border-[#efede8] pt-5">
              {product.description}
            </p>

            {/* Finish Selector */}
            {product.finishes && product.finishes.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold uppercase tracking-[0.14em] text-[#0a0a0a]">
                    Frame / Box Finish
                  </span>
                  <span className="text-[#5c5c58]">{selectedFinish}</span>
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
                            ? "border-[#173530] bg-[#173530] text-white"
                            : "border-[#dcdad4] bg-white text-[#0a0a0a] hover:border-[#0a0a0a]"
                        }`}
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-black/20"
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
                  <span className="font-semibold uppercase tracking-[0.14em] text-[#0a0a0a]">
                    Dimensions / Edition Tier
                  </span>
                  <Link
                    href="/custom-gifting"
                    className="text-[11px] text-[#173530] underline"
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
                            ? "border-[#0a0a0a] bg-[#0a0a0a] text-white"
                            : "border-[#dcdad4] bg-white text-[#0a0a0a] hover:border-[#0a0a0a]"
                        }`}
                      >
                        <span className="font-medium">{sz.label}</span>
                        <span
                          className={
                            active ? "text-white/85" : "text-[#5c5c58]"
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

            {/* Optional Personalization Note */}
            {product.isCustomizable && (
              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0a0a0a]">
                  <Sparkles className="h-3.5 w-3.5 text-[#173530]" />
                  Personalization / Custom Engraving Note (Optional)
                </label>
                <input
                  type="text"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="e.g., Bride & Groom names, Nikah date, or company logo note"
                  className="w-full border border-[#dcdad4] bg-[#faf9f7] px-3.5 py-2.5 text-xs text-[#0a0a0a] placeholder:text-[#9b9890] focus:border-[#173530] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            {/* Standout "This is a gift" Interactive Toggle (The Sunnah Store synthesis) */}
            <div className="border border-[#dcdad4] bg-[#f5f0e8]/65 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Gift className="h-4 w-4 text-[#173530]" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0a0a0a]">
                      This is a gift
                    </p>
                    <p className="text-[11px] text-[#5c5c58]">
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
                    giftOptions.isGift ? "bg-[#173530]" : "bg-[#d4d1ca]"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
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
                    <div className="mt-4 pt-4 border-t border-[#e2d9c8] space-y-4">
                      {/* Wrap Swatches */}
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0a0a0a] mb-2">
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
                                    ? "border-[#0a0a0a] scale-110"
                                    : "border-black/15"
                                }`}
                                style={{ backgroundColor: wc.hex }}
                              >
                                {selected && (
                                  <Check
                                    className={`h-3.5 w-3.5 ${
                                      wc.name === "Ivory Cream"
                                        ? "text-[#0a0a0a]"
                                        : "text-white"
                                    }`}
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Occasion Pills */}
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0a0a0a] mb-2">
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
                                  ? "border-[#173530] bg-[#173530] text-white"
                                  : "border-[#dcd3c1] bg-white text-[#0a0a0a]"
                              }`}
                            >
                              {occ}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Gift Message */}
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
                          className="w-full border border-[#dcd3c1] bg-white px-3 py-2 text-xs text-[#0a0a0a] focus:border-[#173530] focus:outline-none"
                        />
                      </div>

                      <label className="flex items-center gap-2 text-xs text-[#0a0a0a] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={giftOptions.hidePrice}
                          onChange={(e) =>
                            setGiftOptions((p) => ({
                              ...p,
                              hidePrice: e.target.checked,
                            }))
                          }
                          className="accent-[#173530]"
                        />
                        Hide price from recipient packing slip
                      </label>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quantity + 3-Way Conversion CTA Stack */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-[#dcdad4] h-12">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3.5 h-full hover:bg-[#f6f5f2] cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="px-4 text-sm font-semibold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="px-3.5 h-full hover:bg-[#f6f5f2] cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleAdd(false)}
                  className="flex-1 h-12 bg-[#173530] hover:bg-[#102723] text-white text-xs font-semibold uppercase tracking-[0.2em] transition-colors cursor-pointer"
                >
                  Add to Bag · {formatBDT(livePrice * quantity)}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleAdd(true)}
                  className="h-11 bg-[#0a0a0a] hover:bg-[#222222] text-white text-xs font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer"
                >
                  Buy It Now
                </button>

                <a
                  href={`https://wa.me/${cleanPhone}?text=${whatsappText}`}
                  target="_blank"
                  rel="noreferrer"
                  className="h-11 inline-flex items-center justify-center gap-2 border border-[#173530] text-[#173530] hover:bg-[#173530] hover:text-white text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  Order via WhatsApp
                </a>
              </div>
            </div>

            {/* Trust Micro-copy */}
            <div className="grid grid-cols-2 gap-3 pt-2 text-[11px] text-[#5c5c58]">
              <div className="flex items-start gap-2">
                <Truck className="h-4 w-4 text-[#173530] shrink-0 mt-0.5" />
                <span>
                  24–72h Delivery: ৳ {settings.dhakaShippingFee} Dhaka, ৳{" "}
                  {settings.outsideShippingFee} Nationwide
                </span>
              </div>
              <div className="flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 text-[#173530] shrink-0 mt-0.5" />
                <span>Cash on Delivery, bKash &amp; 14-day Glass Guarantee</span>
              </div>
            </div>

            {/* Hairline Accordions */}
            <div className="border-t border-[#e6e4df] divide-y divide-[#e6e4df] pt-2">
              {[
                {
                  id: "specs",
                  title: "Craftsmanship & Specifications",
                  content: (
                    <ul className="space-y-1.5 text-xs text-[#4a4945] list-disc pl-4">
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
                    <p className="text-xs text-[#4a4945] leading-relaxed">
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
                    <p className="text-xs text-[#4a4945] leading-relaxed">
                      Ordering 10+ pieces for your company or requesting custom
                      artwork sizing? Visit our{" "}
                      <Link
                        href="/custom-gifting"
                        className="text-[#173530] underline font-medium"
                      >
                        Corporate &amp; Custom Studio
                      </Link>{" "}
                      for tiered pricing and mockup proofs.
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
                    className="flex w-full items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-[#0a0a0a] cursor-pointer"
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
          <section className="mt-20 pt-14 border-t border-[#e6e4df]">
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#173530]">
                  Curated Pairings
                </p>
                <h2 className="font-serif text-3xl text-[#0a0a0a] mt-1">
                  Pairs Well With
                </h2>
              </div>
              <Link
                href="/shop"
                className="text-xs font-semibold uppercase tracking-[0.16em] underline"
              >
                Explore All
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {related.map((rp, i) => (
                <ProductCard key={rp.id} product={rp} index={i} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
