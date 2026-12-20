"use client";

import React from "react";
import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";

interface FloralBannerProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  showBack?: boolean;
  compact?: boolean;
}

export function FloralBanner({
  title,
  subtitle,
  icon,
  showBack = false,
  compact = false,
}: FloralBannerProps) {
  const router = useRouter();

  return (
    <div
      className={`relative overflow-hidden maroon-gradient text-white shadow-md ${
        compact ? "px-4 py-3" : "px-4 py-5"
      }`}
    >
      {/* Decorative floral & golden corner accents */}
      <div className="pointer-events-none absolute -left-4 -top-4 h-20 w-20 rounded-full bg-amber-300/20 blur-xl" />
      <div className="pointer-events-none absolute -right-4 -bottom-4 h-20 w-20 rounded-full bg-pink-300/20 blur-xl" />
      <div className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-amber-300/40 text-2xl select-none">
        ✿
      </div>
      <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-amber-300/40 text-2xl select-none">
        ✿
      </div>

      {showBack ? (
        <div className="relative z-10 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 transition"
            aria-label="Go back"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="font-serif-display text-lg md:text-xl font-bold tracking-wide">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs text-amber-100/90">{subtitle}</p>
            )}
          </div>
        </div>
      ) : (
        <div className="relative z-10 text-center">
          <div className="inline-flex items-center justify-center gap-2">
            <span className="text-amber-300 text-sm">❦</span>
            {icon}
            <h1 className="font-serif-display text-2xl md:text-3xl font-bold tracking-wide">
              {title}
            </h1>
            <span className="text-amber-300 text-sm scale-x-[-1] inline-block">❦</span>
          </div>
          {subtitle && (
            <p className="mt-1 text-xs md:text-sm text-amber-100/90">{subtitle}</p>
          )}
        </div>
      )}
    </div>
  );
}
