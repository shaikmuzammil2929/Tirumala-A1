"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronRight, Crown, Image as ImageIcon } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { CategoryIcon } from "@/components/CategoryIcon";
import { CategoryGalleryView } from "@/components/CategoryGalleryView";
import { GrandCategoryBanner } from "@/components/GrandCategoryBanner";

const MANDAP_TYPES = [
  { key: "All", label: "All", icon: "Crown" },
  { key: "Royal", label: "Royal\nMandap", icon: "Crown" },
  { key: "Traditional", label: "Traditional\nMandap", icon: "Columns3" },
  { key: "Modern", label: "Modern\nMandap", icon: "Sofa" },
  { key: "Floral", label: "Floral\nMandap", icon: "Flower2" },
];

function MandapContent() {
  const searchParams = useSearchParams();
  const initialView = searchParams.get("view");
  const { items } = useApp();

  const [selectedType, setSelectedType] = useState("All");
  const [galleryItemId, setGalleryItemId] = useState<string | null>(initialView);
  const [showAllGallery, setShowAllGallery] = useState(Boolean(initialView));

  const mandapItems = useMemo(
    () => items.filter((i) => i.active && i.categorySlug === "mandap-designs"),
    [items]
  );

  const filteredItems = useMemo(() => {
    if (selectedType === "All") return mandapItems;
    return mandapItems.filter(
      (i) =>
        (i.subcategory || "").toLowerCase() === selectedType.toLowerCase() ||
        i.theme.toLowerCase() === selectedType.toLowerCase()
    );
  }, [mandapItems, selectedType]);

  if (showAllGallery) {
    const activeItem = mandapItems.find((i) => i.id === galleryItemId);
    return (
      <CategoryGalleryView
        bannerTitle={activeItem ? activeItem.name : "Mandap Designs"}
        bannerSubtitle="Traditional & Modern Mandap Setups"
        bannerImage="/images/mandap-banner-bg.png"
        bannerIcon={<Crown className="h-6 w-6" />}
        galleryTitle={activeItem ? `${activeItem.name} Gallery` : "Mandap Designs Gallery"}
        bookButtonLabel="Book This Mandap Design"
        items={mandapItems}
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
      {/* Grand Curved Maroon & Golden Divider Banner */}
      <GrandCategoryBanner
        title="Mandap Designs"
        subtitle="Traditional & Modern Mandap Setups"
        image="/images/mandap-banner-bg.png"
        icon={<Crown className="h-6 w-6" />}
        actionButton={
          <button
            type="button"
            onClick={() => setShowAllGallery(true)}
            className="inline-flex items-center gap-1 rounded-full gold-gradient px-3.5 py-1.5 text-[11px] sm:text-xs font-extrabold text-[#3b131a] shadow-md hover:brightness-105 transition"
          >
            <span>View Gallery</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        }
      />

      {/* Mandap Types Title */}
      <div className="px-3 md:px-6">
        <div className="flex items-center justify-center gap-3">
          <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#d49b27] to-[#d49b27]" />
          <h2 className="font-serif-display text-lg sm:text-xl font-extrabold text-[#800b25]">
            Mandap Types
          </h2>
          <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#d49b27] to-[#d49b27]" />
        </div>
      </div>

      {/* Horizontal Filter Tabs */}
      <div className="px-3 md:px-6">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {MANDAP_TYPES.map((mt) => {
            const active = selectedType === mt.key;
            return (
              <button
                key={mt.key}
                type="button"
                onClick={() => setSelectedType(mt.key)}
                className={`flex shrink-0 flex-col items-center justify-center rounded-2xl border px-3 py-2 min-w-[76px] transition ${
                  active
                    ? "maroon-gradient text-white border-[#800b25] shadow-sm"
                    : "bg-white text-[#800b25] border-[#ebd9c5]"
                }`}
              >
                <CategoryIcon name={mt.icon} className="h-4 w-4" />
                <span className="mt-1 whitespace-pre-line text-center text-[10px] font-bold leading-tight">
                  {mt.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2-Column Mandap Subcategory Cards (1st image + View Gallery -> related photos & videos) */}
      <div className="px-3 md:px-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
        {filteredItems.map((man) => (
          <div
            key={man.id}
            onClick={() => {
              setGalleryItemId(man.id);
              setShowAllGallery(true);
            }}
            className="group cursor-pointer overflow-hidden rounded-2xl border border-[#ebd9c5] bg-white p-2 shadow-sm transition hover:border-[#800b25] hover:shadow-md"
          >
            <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#f8efe3]">
              <img
                src={man.images[0]}
                alt={man.name}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
            </div>
            <h3 className="mt-2 text-center font-serif-display text-xs sm:text-sm font-extrabold text-[#3b131a] line-clamp-1">
              {man.name}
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

export default function MandapDesignsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading mandap designs...</div>}>
      <MandapContent />
    </Suspense>
  );
}
