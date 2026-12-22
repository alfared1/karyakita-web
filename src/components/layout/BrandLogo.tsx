import React from "react";

interface BrandLogoProps {
  variant?: "light" | "dark" | "icon";
  size?: number;
  roundedClass?: string;
  showWordmark?: boolean;
  className?: string;
  /** Kelas tambahan untuk baris "AI & Venture Studio", mis. menyembunyikannya di ruang sempit. */
  subtitleClassName?: string;
}

export function BrandLogo({
  variant = "light",
  size = 38,
  roundedClass = "rounded-[11px]",
  showWordmark = true,
  className = "",
  subtitleClassName = "",
}: BrandLogoProps) {
  const isDark = variant === "dark";
  const isIconOnly = variant === "icon" || !showWordmark;

  const bgFill = isDark ? "#FFFFFF" : "#0F4C3A";
  const kMarkFill = isDark ? "#0F4C3A" : "#FFFFFF";
  const titleColor = isDark ? "text-white" : "text-[#0F4C3A]";
  const subtitleColor = isDark ? "text-emerald-200" : "text-[#5F6662]";

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div
        className={`flex-shrink-0 overflow-hidden shadow-xs transition-transform duration-200 hover:scale-105 ${roundedClass}`}
        style={{ width: size, height: size, backgroundColor: bgFill }}
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Logo KaryaKita"
        >
          <rect width="100" height="100" fill={bgFill} />
          <path d="M23 24 H36 V49 L23 66 Z" fill={kMarkFill} />
          <path d="M61 24 H78 L41 76 H24 Z" fill={kMarkFill} />
          <path d="M66 49 L79 76 H62 L56 63 Z" fill={kMarkFill} />
        </svg>
      </div>

      {!isIconOnly && (
        <div className="flex flex-col leading-none">
          <span className={`font-display font-extrabold text-[19px] tracking-tight ${titleColor}`}>
            KaryaKita
          </span>
          <span className={`text-[9.5px] font-semibold tracking-[0.14em] uppercase mt-0.5 ${subtitleColor} ${subtitleClassName}`}>
            AI &amp; Venture Studio
          </span>
        </div>
      )}
    </div>
  );
}
