"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, Plus } from "lucide-react";
import { formatBDT } from "@/lib/api";
import { useStore } from "@/context/StoreContext";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  index?: number;
  showAddToCart?: boolean;
}

const finishSwatchMap: Record<string, string> = {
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

export function ProductCard({
  product,
  index = 0,
  showAddToCart = false,
}: ProductCardProps) {
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const [hovered, setHovered] = useState(false);

  const primaryImg =
    product.images?.[0] || "/images/shobdeal/cover-gallery.jpg";
  const secondaryImg = product.images?.[1] || primaryImg;
  const hasDiscount =
    product.compareAtPrice > 0 && product.compareAtPrice > product.basePrice;
  const discountPct = hasDiscount
    ? Math.round(
        ((product.compareAtPrice - product.basePrice) /
          product.compareAtPrice) *
          100
      )
    : 0;
  const saved = isInWishlist(product.id);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      imageUrl: primaryImg,
      finish: product.finishes?.[0] || "Natural Wood",
      sizeLabel: product.sizes?.[0]?.label || "Standard",
      unitPrice: product.sizes?.[0]?.price || product.basePrice,
      quantity: 1,
      customNote: "",
    });
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.2) }}
      className="group flex flex-col"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[4/5] w-full overflow-hidden bg-[#EAE4D8] border border-[#242321]/10"
      >
        <img
          src={primaryImg}
          alt={product.title}
          loading="lazy"
          decoding="async"
          className={`h-full w-full object-cover transition-all duration-700 ease-out ${
            hovered && secondaryImg !== primaryImg
              ? "opacity-0 scale-105"
              : "opacity-100 group-hover:scale-105"
          }`}
        />
        {secondaryImg !== primaryImg && (
          <img
            src={secondaryImg}
            alt={`${product.title} alternate view`}
            loading="lazy"
            decoding="async"
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${
              hovered ? "opacity-100 scale-105" : "opacity-0 scale-100"
            }`}
          />
        )}

        {/* Top row: Wishlist heart (left) + Badge (right) */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between">
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={
              saved ? "Remove from wishlist" : `Save ${product.title} to wishlist`
            }
            className={`h-8 w-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              saved
                ? "bg-[#643940] text-[#F2EEE6]"
                : "bg-[#F2EEE6]/90 text-[#242321] hover:bg-[#29453F] hover:text-[#F2EEE6]"
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${saved ? "fill-current" : ""}`} />
          </button>

          {(product.badge || hasDiscount) && (
            <span
              className={`px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                product.badge === "Sale" || hasDiscount
                  ? "bg-[#643940] text-[#F2EEE6]"
                  : "bg-[#29453F] text-[#F2EEE6]"
              }`}
            >
              {product.badge || `-${discountPct}%`}
            </span>
          )}
        </div>

        {/* Quick Add */}
        {!showAddToCart && (
          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={`Quick add ${product.title} to bag`}
            className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 bg-[#F2EEE6]/95 hover:bg-[#29453F] text-[#242321] hover:text-[#F2EEE6] px-3 py-2 text-[11px] font-medium uppercase tracking-[0.12em] transition-all duration-300 md:opacity-0 md:translate-y-2 md:group-hover:opacity-100 md:group-hover:translate-y-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add to Bag</span>
          </button>
        )}
      </Link>

      {/* Metadata */}
      <div className="pt-3.5 flex flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/products/${product.slug}`}
            className="text-[14px] font-medium text-[#242321] leading-snug hover:text-[#29453F] transition-colors line-clamp-1"
          >
            {product.title}
          </Link>
          <span className="text-[10px] tracking-[0.08em] text-[#57544f] uppercase shrink-0 pt-0.5">
            {product.sku}
          </span>
        </div>

        <p className="text-[12px] text-[#57544f] line-clamp-1">
          {product.subtitle}
        </p>

        {/* Finishes & BDT Pricing */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-baseline gap-2">
            <span className="text-[14px] font-semibold text-[#242321]">
              {formatBDT(product.basePrice)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-[12px] text-[#57544f]/75 line-through">
                  {formatBDT(product.compareAtPrice)}
                </span>
                <span className="text-[10px] font-semibold text-[#643940]">
                  -{discountPct}%
                </span>
              </>
            )}
          </div>

          {product.finishes && product.finishes.length > 0 && (
            <div
              className="flex items-center gap-1"
              title={product.finishes.join(" · ")}
            >
              {product.finishes.slice(0, 4).map((finish) => (
                <span
                  key={finish}
                  className="h-3 w-3 rounded-full border border-[#242321]/20"
                  style={{
                    backgroundColor: finishSwatchMap[finish] || "#8D6242",
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {showAddToCart && (
          <button
            type="button"
            onClick={handleQuickAdd}
            className="mt-2.5 w-full bg-[#29453F] hover:bg-[#1e3530] text-[#F2EEE6] py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer"
          >
            Add to Cart
          </button>
        )}
      </div>
    </motion.article>
  );
}
