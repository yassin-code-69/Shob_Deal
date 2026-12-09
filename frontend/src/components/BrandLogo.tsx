import React from "react";

interface BrandLogoProps {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  showSubtitle?: boolean;
}

export function BrandLogo({
  variant = "dark",
  size = "md",
  showSubtitle = false,
}: BrandLogoProps) {
  const src =
    variant === "light"
      ? "/images/shobdeal/brand-logo-light.png"
      : "/images/shobdeal/brand-logo.png";

  const heightClass =
    size === "lg"
      ? "h-8 sm:h-10"
      : size === "sm"
      ? "h-5"
      : "h-6 sm:h-[26px]";

  return (
    <span className="inline-flex flex-col leading-none select-none">
      <img
        src={src}
        alt="ShobDeal"
        className={`${heightClass} w-auto object-contain`}
      />
      {showSubtitle && (
        <span
          className={`text-[9px] uppercase tracking-[0.26em] mt-1.5 ${
            variant === "light" ? "text-white/60" : "text-[#5c5c58]"
          }`}
        >
          Curated Frames &amp; Gifting
        </span>
      )}
    </span>
  );
}
