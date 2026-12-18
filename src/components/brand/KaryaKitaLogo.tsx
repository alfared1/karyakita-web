import React from "react";

interface KaryaKitaLogoProps {
  variant?: "light" | "dark" | "icon";
  className?: string;
  iconSize?: number;
}

export function KaryaKitaLogo({
  variant = "light",
  className = "",
  iconSize = 38,
}: KaryaKitaLogoProps) {
  const isDark = variant === "dark";
  const isIconOnly = variant === "icon";

  // Light variant: Used on light background (Deep Emerald #0F4C3A container, white K, deep emerald wordmark)
  // Dark variant: Used on dark/emerald background (White container, deep emerald K, white wordmark)
  const bgFill = isDark ? "#FFFFFF" : "#0F4C3A";
  const kMarkFill = isDark ? "#0F4C3A" : "#FFFFFF";
  const brandTextFill = isDark ? "text-white" : "text-[#0F4C3A]";

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Geometric SVG Icon */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0 transition-transform duration-200 hover:scale-105"
        aria-label="KaryaKita Logo Icon"
      >
        {/* Rounded Square 1:1 */}
        <rect x="0" y="0" width="100" height="100" rx="10" fill={bgFill} />

        {/* Monogram K: Top-Left Vertical Stem with Diagonal Cut */}
        <path d="M19 19 H34 V38 L19 54 Z" fill={kMarkFill} />

        {/* Monogram K: Main Diagonal Slash */}
        <path d="M60.5 19 H81 L24.5 81 H19 V65 Z" fill={kMarkFill} />

        {/* Monogram K: Lower-Right Leg */}
        <path d="M57.5 55 L47.5 66.5 L60.5 81 H81 Z" fill={kMarkFill} />
      </svg>

      {/* Wordmark (hidden if variant === 'icon') */}
      {!isIconOnly && (
        <span
          className={`font-extrabold text-[22px] tracking-tight leading-none ${brandTextFill}`}
          style={{ fontFamily: "var(--font-heading)" }}
        >
          KaryaKita
        </span>
      )}
    </div>
  );
}
