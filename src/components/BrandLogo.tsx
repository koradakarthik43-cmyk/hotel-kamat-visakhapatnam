import React from "react";

interface BrandLogoProps {
  variant?: "light" | "dark";
  compact?: boolean;
}

export function BrandLogo({ variant = "light", compact = false }: BrandLogoProps) {
  const titleColor = variant === "light" ? "text-[#FAF5EC]" : "text-[#1F1718]";
  const subColor = variant === "light" ? "text-[#D4AF37]" : "text-[#5B121F]";

  return (
    <div
      className="inline-flex items-center gap-3 select-none group"
      title="Custom Hotel Kamat digital concept wordmark"
    >
      {/* Custom Architectural & Spice Crest SVG */}
      <div className="relative flex items-center justify-center w-10 h-10 rounded-full border border-[#D4AF37]/50 bg-[#5B121F]/90 shadow-md transition-transform duration-300 group-hover:scale-105">
        <svg
          viewBox="0 0 40 40"
          className="w-6 h-6 text-[#D4AF37]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M20 4C14 10 10 16 10 23C10 28.5228 14.4772 33 20 33C25.5228 33 30 28.5228 30 23C30 16 26 10 20 4Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M20 11V27M15 19H25"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="20" cy="36" r="1.5" fill="currentColor" />
        </svg>
      </div>

      <div className="flex flex-col leading-none">
        <span
          className={`font-serif tracking-[0.18em] font-semibold ${
            compact ? "text-base" : "text-lg sm:text-xl"
          } ${titleColor}`}
        >
          HOTEL KAMAT
        </span>
        {!compact && (
          <span
            className={`text-[10px] tracking-[0.26em] uppercase mt-1 font-medium ${subColor}`}
          >
            Visakhapatnam • Est. Concept
          </span>
        )}
      </div>
    </div>
  );
}
