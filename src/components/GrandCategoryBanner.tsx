"use client";

import React from "react";
import { ChevronLeft } from "lucide-react";

interface GrandCategoryBannerProps {
  title: string;
  subtitle: string;
  image: string;
  icon: React.ReactNode;
  onBack?: () => void;
  actionButton?: React.ReactNode;
  darkTextRight?: boolean;
}

export function GrandCategoryBanner({
  title,
  subtitle,
  image,
  icon,
  onBack,
  actionButton,
}: GrandCategoryBannerProps) {
  return (
    <div className="group relative overflow-hidden border-b border-[#e5c99b] min-h-[175px] sm:min-h-[215px] md:min-h-[245px] flex items-stretch bg-[#4a0413]">
      {/* Full-bleed grand background image with subtle hover zoom */}
      <img
        src={image}
        alt={title}
        className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
      />

      {/* Subtle dark vignette on right for depth without hiding details */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/15 via-transparent to-black/30" />

      {/* Left Deep Maroon Panel + Prominent Golden Curved SVG Divider */}
      <div className="relative z-10 flex w-[60%] sm:w-[50%] md:w-[46%] items-center">
        {/* SVG Maroon Fill + Prominent Double-Gold S-Curve */}
        <svg
          viewBox="0 0 420 240"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[4px_0_14px_rgba(0,0,0,0.35)]"
        >
          <defs>
            <linearGradient id="maroonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7a0922" />
              <stop offset="55%" stopColor="#5c0518" />
              <stop offset="100%" stopColor="#3f020f" />
            </linearGradient>
            <linearGradient id="goldCurve" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="45%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>

          {/* Maroon curved shape */}
          <path
            d="M0,0 L315,0 C395,55 395,185 315,240 L0,240 Z"
            fill="url(#maroonGrad)"
          />

          {/* Outer soft gold glow */}
          <path
            d="M315,0 C395,55 395,185 315,240"
            fill="none"
            stroke="#fbbf24"
            strokeOpacity="0.35"
            strokeWidth="12"
          />

          {/* Prominent Golden-Yellow Curved Center Divider */}
          <path
            d="M315,0 C395,55 395,185 315,240"
            fill="none"
            stroke="url(#goldCurve)"
            strokeWidth="6"
          />

          {/* Inner delicate gold accent line */}
          <path
            d="M302,0 C380,55 380,185 302,240"
            fill="none"
            stroke="#fde68a"
            strokeOpacity="0.7"
            strokeWidth="1.5"
          />
        </svg>

        {/* Text Content over Maroon Area */}
        <div className="relative z-10 w-[86%] p-4 sm:p-6 md:p-8 text-white">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-100 hover:bg-white/25 transition"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Back
            </button>
          )}
          <div className="text-amber-300 drop-shadow-sm">{icon}</div>
          <h1 className="mt-1 font-serif-display text-xl sm:text-2xl md:text-3xl font-extrabold leading-tight tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]">
            {title}
          </h1>
          <p className="mt-1 text-[11px] sm:text-xs md:text-sm text-amber-100/95 leading-snug max-w-[230px] sm:max-w-xs">
            {subtitle}
          </p>
          {actionButton && <div className="mt-2.5">{actionButton}</div>}
        </div>
      </div>
    </div>
  );
}
