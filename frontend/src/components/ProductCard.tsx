"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, Sparkles } from "lucide-react";
import { formatBDT } from "@/lib/api";
import { useStore } from "@/context/StoreContext";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  index?: number;
}

const finishSwatchMap: Record<string, string> = {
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

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addToCart } = useStore();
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

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.25) }}
      className="group flex flex-col"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[4/5] w-full overflow-hidden bg-[#f6f5f2] border border-[#eceae4]"
      >
        <img
          src={primaryImg}
          alt={product.title}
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
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${
              hovered ? "opacity-100 scale-105" : "opacity-0 scale-100"
            }`}
          />
        )}

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between pointer-events-none">
          {product.isCustomizable ? (
            <span className="inline-flex items-center gap-1 bg-white/90 backdrop-blur-sm px-2 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#173530]">
              <Sparkles className="h-2.5 w-2.5" />
              Customizable
            </span>
          ) : (
            <span />
          )}

          {(product.badge || hasDiscount) && (
            <span
              className={`px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                product.badge === "Sale" || hasDiscount
                  ? "bg-[#0a0a0a] text-white"
                  : "bg-[#173530] text-white"
              }`}
            >
              {product.badge || `-${discountPct}%`}
            </span>
          )}
        </div>

        {/* ILYN-inspired subtle bottom-left quick add */}
        <button
          type="button"
          onClick={handleQuickAdd}
          aria-label={`Quick add ${product.title} to bag`}
          className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 bg-white/95 hover:bg-[#173530] text-[#0a0a0a] hover:text-white px-3 py-2 text-[11px] font-medium uppercase tracking-[0.12em] shadow-sm transition-all duration-300 md:opacity-0 md:translate-y-2 md:group-hover:opacity-100 md:group-hover:translate-y-0 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Quick Add</span>
        </button>
      </Link>

      {/* Metadata */}
      <div className="pt-3.5 flex flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/products/${product.slug}`}
            className="text-[14px] font-medium text-[#0a0a0a] leading-snug hover:text-[#173530] transition-colors line-clamp-1"
          >
            {product.title}
          </Link>
          <span className="text-[10px] tracking-[0.08em] text-[#8b8982] uppercase shrink-0 pt-0.5">
            {product.sku}
          </span>
        </div>

        <p className="text-[12px] text-[#6d6b66] line-clamp-1">
          {product.subtitle}
        </p>

        {/* Finishes & Pricing row */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-baseline gap-2">
            <span className="text-[14px] font-semibold text-[#0a0a0a]">
              {formatBDT(product.basePrice)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-[12px] text-[#9b9890] line-through">
                  {formatBDT(product.compareAtPrice)}
                </span>
                <span className="text-[10px] font-semibold text-[#b91c1c]">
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
                  className="h-3 w-3 rounded-full border border-black/15"
                  style={{
                    backgroundColor: finishSwatchMap[finish] || "#8D6242",
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}
