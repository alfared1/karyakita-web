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
        <rect width="100" height="100" rx="14" fill={bgFill} />

        {/* Monogram K: Left Vertical Stem with Diagonal Cut */}
        <path d="M23 24 H36 V49 L23 66 Z" fill={kMarkFill} />

        {/* Monogram K: Main Diagonal Slash */}
        <path d="M61 24 H78 L41 76 H24 Z" fill={kMarkFill} />

        {/* Monogram K: Lower-Right Leg */}
        <path d="M66 49 L79 76 H62 L56 63 Z" fill={kMarkFill} />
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
