"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronRight, Flower2, Image as ImageIcon } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { CategoryIcon } from "@/components/CategoryIcon";
import { CategoryGalleryView } from "@/components/CategoryGalleryView";

const DECOR_TYPES = [
  { key: "All", label: "All", icon: "Flower2" },
  { key: "Stage Decor", label: "Stage\nDecor", icon: "Columns3" },
  { key: "Entry Decor", label: "Entry\nDecor", icon: "Crown" },
  { key: "Mehendi Decor", label: "Mehendi\nDecor", icon: "Sparkles" },
  { key: "Haldi Decor", label: "Haldi\nDecor", icon: "Flame" },
  { key: "Sangeet Decor", label: "Sangeet\nDecor", icon: "Music" },
  { key: "Reception Decor", label: "Reception\nDecor", icon: "Sofa" },
];

function DecorationsContent() {
  const searchParams = useSearchParams();
  const initialView = searchParams.get("view");
  const { items } = useApp();

  const [selectedType, setSelectedType] = useState("All");
  const [galleryItemId, setGalleryItemId] = useState<string | null>(initialView);
  const [showAllGallery, setShowAllGallery] = useState(Boolean(initialView));

  const decorationItems = useMemo(
    () => items.filter((i) => i.active && i.categorySlug === "decorations"),
    [items]
  );

  const filteredItems = useMemo(() => {
    if (selectedType === "All") return decorationItems;
    return decorationItems.filter((i) => i.subcategory === selectedType);
  }, [decorationItems, selectedType]);

  if (showAllGallery) {
    const activeItem = decorationItems.find((i) => i.id === galleryItemId);
    return (
      <CategoryGalleryView
        bannerTitle={activeItem ? activeItem.name : "Decorations"}
        bannerSubtitle="Elegant & Memorable Wedding Decorations"
        bannerImage={activeItem?.images[0] || "/images/hero-slide-2.png"}
        bannerIcon={<Flower2 className="h-6 w-6" />}
        galleryTitle="Decorations Gallery"
        bookButtonLabel="Book This Decoration"
        items={decorationItems}
        initialItemId={galleryItemId || undefined}
        onBack={() => {
          setShowAllGallery(false);
          setGalleryItemId(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-4 pb-8">
      {/* Curved Maroon Banner matching image copy 16.png */}
      <div className="relative overflow-hidden border-b border-[#ebd9c5] min-h-[165px] sm:min-h-[200px] flex items-center bg-[#5e0619]">
        <div className="relative z-10 w-[56%] sm:w-[46%] maroon-gradient p-4 sm:p-6 text-white rounded-r-[48px] shadow-xl border-r-2 border-amber-300/80">
          <div className="text-amber-300">
            <Flower2 className="h-6 w-6" />
          </div>
          <h1 className="mt-1 font-serif-display text-xl sm:text-2xl font-extrabold">
            Decorations
          </h1>
          <p className="mt-1 text-[11px] sm:text-xs text-amber-100/90 leading-snug">
            Elegant &amp; Memorable Wedding Decorations
          </p>
          <button
            type="button"
            onClick={() => setShowAllGallery(true)}
            className="mt-2.5 inline-flex items-center gap-1 rounded-full gold-gradient px-3.5 py-1 text-[11px] font-extrabold text-[#3b131a] shadow-sm"
          >
            <span>View Gallery</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="absolute inset-y-0 right-0 w-[60%] sm:w-[64%]">
          <img
            src="/images/hero-slide-2.png"
            alt="Decorations"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Decoration Types Title */}
      <div className="px-3 md:px-6">
        <div className="flex items-center justify-center gap-3">
          <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#d49b27] to-[#d49b27]" />
          <h2 className="font-serif-display text-lg sm:text-xl font-extrabold text-[#800b25]">
            Decoration Types
          </h2>
          <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#d49b27] to-[#d49b27]" />
        </div>
      </div>

      {/* Horizontal Filter Tabs */}
      <div className="px-3 md:px-6">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {DECOR_TYPES.map((dt) => {
            const active = selectedType === dt.key;
            return (
              <button
                key={dt.key}
                type="button"
                onClick={() => setSelectedType(dt.key)}
                className={`flex shrink-0 flex-col items-center justify-center rounded-2xl border px-3 py-2 min-w-[70px] transition ${
                  active
                    ? "maroon-gradient text-white border-[#800b25] shadow-sm"
                    : "bg-white text-[#800b25] border-[#ebd9c5]"
                }`}
              >
                <CategoryIcon name={dt.icon} className="h-4 w-4" />
                <span className="mt-1 whitespace-pre-line text-center text-[10px] font-bold leading-tight">
                  {dt.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2-Column Decoration Subcategory Cards */}
      <div className="px-3 md:px-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
        {filteredItems.map((dec) => (
          <div
            key={dec.id}
            onClick={() => {
              setGalleryItemId(dec.id);
              setShowAllGallery(true);
            }}
            className="group cursor-pointer overflow-hidden rounded-2xl border border-[#ebd9c5] bg-white p-2 shadow-sm transition hover:border-[#800b25] hover:shadow-md"
          >
            <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#f8efe3]">
              <img
                src={dec.images[0]}
                alt={dec.name}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
            </div>
            <h3 className="mt-2 text-center font-serif-display text-xs sm:text-sm font-extrabold text-[#3b131a] line-clamp-1">
              {dec.name}
            </h3>
            <div className="mt-1.5 flex justify-center">
              <span className="inline-flex items-center gap-1 rounded-full maroon-gradient px-3.5 py-1 text-[10px] sm:text-xs font-bold text-white shadow-xs">
                <ImageIcon className="h-3 w-3" />
                <span>View Gallery</span>
                <ChevronRight className="h-3 w-3" />
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DecorationsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading decorations...</div>}>
      <DecorationsContent />
    </Suspense>
  );
}
