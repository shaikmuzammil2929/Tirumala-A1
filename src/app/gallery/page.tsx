"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Image as ImageIcon, Maximize2, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { FloralBanner } from "@/components/FloralBanner";

export default function GalleryPage() {
  const { gallery, categories } = useApp();
  const [catFilter, setCatFilter] = useState("all");
  const [previewImg, setPreviewImg] = useState<typeof gallery[0] | null>(null);

  const visible =
    catFilter === "all"
      ? gallery
      : gallery.filter((g) => g.categorySlug === catFilter);

  return (
    <div className="space-y-4 pb-8">
      <FloralBanner
        title="Wedding Gallery"
        subtitle="Real Tirumala decorations, mandaps & celebrations"
        icon={<ImageIcon className="h-6 w-6 text-amber-300" />}
      />

      <div className="px-3 md:px-6 flex gap-2 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setCatFilter("all")}
          className={`rounded-full px-3.5 py-1.5 text-xs font-bold shrink-0 ${
            catFilter === "all"
              ? "maroon-gradient text-white"
              : "bg-white border border-[#ebd9c5] text-[#3b131a]"
          }`}
        >
          All Photos
        </button>
        {categories.slice(0, 6).map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCatFilter(c.slug)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold shrink-0 ${
              catFilter === c.slug
                ? "maroon-gradient text-white"
                : "bg-white border border-[#ebd9c5] text-[#3b131a]"
            }`}
          >
            {c.shortName}
          </button>
        ))}
      </div>

      <div className="px-3 md:px-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
        {visible.map((g) => (
          <div
            key={g.id}
            className="group overflow-hidden rounded-2xl border border-[#ebd9c5] bg-white shadow-sm"
          >
            <div
              onClick={() => setPreviewImg(g)}
              className="relative aspect-[4/3] cursor-pointer overflow-hidden"
            >
              <img
                src={g.image}
                alt={g.title}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <span className="absolute right-2 top-2 rounded-lg bg-black/50 p-1.5 text-white">
                <Maximize2 className="h-3.5 w-3.5" />
              </span>
            </div>
            <div className="p-2.5">
              <h3 className="font-serif-display text-xs sm:text-sm font-bold text-[#3b131a] line-clamp-1">
                {g.title}
              </h3>
              <p className="text-[10px] text-neutral-500 line-clamp-1">
                {g.description}
              </p>
              {g.linkedItemId && (
                <Link
                  href={`/product/${g.linkedItemId}`}
                  className="mt-1.5 inline-block text-[11px] font-bold text-[#800b25] hover:underline"
                >
                  View Related Design →
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      {previewImg && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4">
          <button
            type="button"
            onClick={() => setPreviewImg(null)}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={previewImg.image}
            alt={previewImg.title}
            className="max-h-[75vh] max-w-full rounded-2xl object-contain"
          />
          <div className="mt-3 text-center text-white">
            <div className="font-serif-display text-lg font-bold">{previewImg.title}</div>
            <div className="text-xs text-neutral-300">{previewImg.description}</div>
          </div>
        </div>
      )}
    </div>
  );
}
