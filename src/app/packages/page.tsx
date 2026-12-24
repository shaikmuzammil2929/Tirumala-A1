"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Check,
  ChevronRight,
  Crown,
  Gem,
  Gift,
  Layers,
  Leaf,
  Minus,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { CategoryIcon } from "@/components/CategoryIcon";

const COMPARISON_ROWS = [
  { service: "Decorations", basic: true, premium: true, royal: true },
  { service: "Mandap Designs", basic: true, premium: true, royal: true },
  { service: "Catering", basic: true, premium: true, royal: true },
  { service: "Transport", basic: false, premium: true, royal: true },
  { service: "Photography", basic: false, premium: false, royal: true },
  { service: "Accommodation", basic: false, premium: false, royal: true },
  { service: "Pooja Items", basic: false, premium: false, royal: true },
];

export default function PackagesPage() {
  const { items } = useApp();
  const [tierFilter, setTierFilter] = useState<"All" | "Basic" | "Premium" | "Royal">("All");

  const packageItems = useMemo(() => {
    const allPkgs = items.filter((i) => i.active && i.categorySlug === "packages");
    if (tierFilter === "All") return allPkgs;
    return allPkgs.filter((p) => p.packageTier === tierFilter);
  }, [items, tierFilter]);

  return (
    <div className="space-y-4 pb-8">
      {/* Curved Maroon Banner matching image copy 19.png */}
      <div className="relative overflow-hidden border-b border-[#ebd9c5] min-h-[160px] sm:min-h-[195px] flex items-center bg-[#5e0619]">
        <div className="relative z-10 w-[56%] sm:w-[46%] maroon-gradient p-4 sm:p-6 text-white rounded-r-[48px] shadow-xl border-r-2 border-amber-300/80">
          <div className="text-amber-300">
            <Gift className="h-6 w-6" />
          </div>
          <h1 className="mt-1 font-serif-display text-xl sm:text-2xl font-extrabold leading-tight">
            Wedding Packages
          </h1>
          <p className="mt-1 text-[11px] sm:text-xs text-amber-100/90 leading-snug">
            Complete Wedding Solutions with Flexible Inclusions
          </p>
        </div>

        <div className="absolute inset-y-0 right-0 w-[60%] sm:w-[64%]">
          <img
            src="/images/hero-slide-2.png"
            alt="Wedding Packages"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Section Title */}
      <div className="px-3 md:px-6">
        <div className="flex items-center justify-center gap-3">
          <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#d49b27] to-[#d49b27]" />
          <h2 className="font-serif-display text-lg sm:text-xl font-extrabold text-[#800b25]">
            Choose Your Wedding Package
          </h2>
          <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#d49b27] to-[#d49b27]" />
        </div>
      </div>

      {/* Tier Filter Pills */}
      <div className="px-3 md:px-6">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {[
            { key: "All", label: "All Packages", icon: Layers },
            { key: "Basic", label: "Basic", icon: Leaf },
            { key: "Premium", label: "Premium", icon: Crown },
            { key: "Royal", label: "Royal", icon: Gem },
          ].map((t) => {
            const Icon = t.icon;
            const active = tierFilter === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTierFilter(t.key as typeof tierFilter)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                  active
                    ? "maroon-gradient text-white border-[#800b25] shadow-sm"
                    : "bg-white text-[#3b131a] border-[#ebd9c5]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Horizontal Package Cards (No Prices Shown) */}
      <div className="px-3 md:px-6 space-y-3">
        {packageItems.map((pkg) => (
          <div
            key={pkg.id}
            className="flex flex-col sm:flex-row gap-3 rounded-2xl border border-[#ebd9c5] bg-white p-3 shadow-sm"
          >
            <div className="relative sm:w-44 shrink-0 aspect-[16/10] sm:aspect-auto overflow-hidden rounded-xl bg-[#f8efe3]">
              {pkg.badge && (
                <span className="absolute left-0 top-2 z-10 rounded-r-full maroon-gradient px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
                  {pkg.badge}
                </span>
              )}
              <img
                src={pkg.images[0]}
                alt={pkg.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between min-w-0">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-serif-display text-base sm:text-lg font-extrabold text-[#3b131a]">
                    {pkg.name}
                  </h3>
                  {pkg.packageTier && (
                    <span className="shrink-0 rounded-full bg-[#fcebef] px-2.5 py-0.5 text-[10px] font-bold text-[#800b25]">
                      {pkg.packageTier}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-neutral-600 line-clamp-2">
                  {pkg.description}
                </p>

                <div className="mt-2">
                  <div className="text-[11px] font-extrabold text-[#800b25] mb-1.5">
                    What&apos;s Included
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {pkg.includes.slice(0, 5).map((inc, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col items-center rounded-xl bg-[#fffaf3] border border-[#f2e2cf] px-2.5 py-1.5 min-w-[68px] text-center"
                      >
                        <CategoryIcon
                          name={inc.icon}
                          className="h-4 w-4 text-[#800b25]"
                        />
                        <span className="mt-0.5 text-[10px] font-semibold text-[#3b131a] leading-tight">
                          {inc.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {pkg.bookingEnabled !== false && (
                <Link
                  href={`/book/${pkg.id}`}
                  className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full maroon-gradient py-2 text-xs sm:text-sm font-bold text-white shadow-sm hover:opacity-95 transition"
                >
                  <Calendar className="h-4 w-4 text-amber-200" />
                  <span>Book This Package</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Package Comparison Table */}
      <div className="px-3 md:px-6 pt-2">
        <div className="rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-sm overflow-x-auto">
          <h3 className="font-serif-display text-base font-extrabold text-[#800b25] mb-3">
            Package Comparison
          </h3>
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[#ebd9c5] text-[#800b25]">
                <th className="py-2 pr-3">Services</th>
                <th className="py-2 px-3 text-center">Basic</th>
                <th className="py-2 px-3 text-center">Premium</th>
                <th className="py-2 px-3 text-center">Royal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f4e7d8]">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.service}>
                  <td className="py-2 pr-3 font-bold text-[#3b131a]">{row.service}</td>
                  <td className="py-2 px-3 text-center">
                    {row.basic ? (
                      <Check className="mx-auto h-4 w-4 text-emerald-600" />
                    ) : (
                      <Minus className="mx-auto h-4 w-4 text-neutral-300" />
                    )}
                  </td>
                  <td className="py-2 px-3 text-center">
                    {row.premium ? (
                      <Check className="mx-auto h-4 w-4 text-emerald-600" />
                    ) : (
                      <Minus className="mx-auto h-4 w-4 text-neutral-300" />
                    )}
                  </td>
                  <td className="py-2 px-3 text-center">
                    {row.royal ? (
                      <Check className="mx-auto h-4 w-4 text-emerald-600" />
                    ) : (
                      <Minus className="mx-auto h-4 w-4 text-neutral-300" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
