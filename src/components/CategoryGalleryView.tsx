"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Film,
  Heart,
  Image as ImageIcon,
  Play,
  X,
} from "lucide-react";
import { CatalogItem, MediaAsset } from "@/lib/types";
import { useApp } from "@/context/AppContext";

interface CategoryGalleryViewProps {
  bannerTitle: string;
  bannerSubtitle: string;
  bannerImage: string;
  bannerIcon: React.ReactNode;
  galleryTitle: string;
  bookButtonLabel: string;
  items: CatalogItem[];
  onBack?: () => void;
  initialItemId?: string;
}

export function CategoryGalleryView({
  bannerTitle,
  bannerSubtitle,
  bannerImage,
  bannerIcon,
  galleryTitle,
  bookButtonLabel,
  items,
  onBack,
  initialItemId,
}: CategoryGalleryViewProps) {
  const { wishlist, toggleWishlist } = useApp();
  const [mediaFilter, setMediaFilter] = useState<"all" | "photo" | "video">("all");
  const [lightbox, setLightbox] = useState<MediaAsset | null>(null);

  const selectedItem = useMemo(() => {
    if (initialItemId) {
      return items.find((i) => i.id === initialItemId) || items[0];
    }
    return items[0];
  }, [items, initialItemId]);

  const allMedia = useMemo(() => {
    if (initialItemId && selectedItem) {
      return selectedItem.media.map((m) => ({ ...m, itemId: selectedItem.id }));
    }
    return items.flatMap((it) =>
      it.media.map((m) => ({ ...m, itemId: it.id }))
    );
  }, [items, initialItemId, selectedItem]);

  const photoCount = allMedia.filter((m) => m.type === "photo").length;
  const videoCount = allMedia.filter((m) => m.type === "video").length;

  const visibleMedia = useMemo(() => {
    if (mediaFilter === "all") return allMedia;
    return allMedia.filter((m) => m.type === mediaFilter);
  }, [allMedia, mediaFilter]);

  const targetBookItem = selectedItem || items[0];

  return (
    <div className="space-y-4 pb-8">
      {/* Curved Maroon & Image Split Banner (matching image copy 17.png & 18.png) */}
      <div className="relative overflow-hidden border-b border-[#ebd9c5] min-h-[150px] sm:min-h-[190px] flex items-center bg-[#5e0619]">
        <div className="relative z-10 w-[55%] sm:w-[46%] maroon-gradient p-4 sm:p-6 text-white rounded-r-[48px] shadow-xl border-r-2 border-amber-300/80">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-100 hover:bg-white/25"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Back
            </button>
          )}
          <div className="flex items-center gap-2 text-amber-300">
            {bannerIcon}
          </div>
          <h1 className="mt-1 font-serif-display text-xl sm:text-2xl font-extrabold leading-tight">
            {bannerTitle}
          </h1>
          <p className="mt-1 text-[11px] sm:text-xs text-amber-100/90 leading-snug">
            {bannerSubtitle}
          </p>
        </div>

        <div className="absolute inset-y-0 right-0 w-[62%] sm:w-[64%]">
          <img
            src={bannerImage}
            alt={bannerTitle}
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Gallery Title with Gold Lines */}
      <div className="px-3 md:px-6">
        <div className="flex items-center justify-center gap-3">
          <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#d49b27] to-[#d49b27]" />
          <h2 className="font-serif-display text-lg sm:text-xl font-extrabold text-[#800b25]">
            {galleryTitle}
          </h2>
          <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#d49b27] to-[#d49b27]" />
        </div>
      </div>

      {/* All / Photos / Videos Filter Pills */}
      <div className="px-3 md:px-6">
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setMediaFilter("all")}
            className={`flex items-center justify-center gap-1.5 rounded-full border py-2 text-xs font-bold transition ${
              mediaFilter === "all"
                ? "maroon-gradient text-white border-[#800b25] shadow-sm"
                : "bg-white text-[#3b131a] border-[#ebd9c5]"
            }`}
          >
            <span>All ({allMedia.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setMediaFilter("photo")}
            className={`flex items-center justify-center gap-1.5 rounded-full border py-2 text-xs font-bold transition ${
              mediaFilter === "photo"
                ? "maroon-gradient text-white border-[#800b25] shadow-sm"
                : "bg-white text-[#3b131a] border-[#ebd9c5]"
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5 text-[#800b25]" />
            <span>Photos ({photoCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setMediaFilter("video")}
            className={`flex items-center justify-center gap-1.5 rounded-full border py-2 text-xs font-bold transition ${
              mediaFilter === "video"
                ? "maroon-gradient text-white border-[#800b25] shadow-sm"
                : "bg-white text-[#3b131a] border-[#ebd9c5]"
            }`}
          >
            <Film className="h-3.5 w-3.5 text-[#800b25]" />
            <span>Videos ({videoCount})</span>
          </button>
        </div>
      </div>

      {/* 2-Column Photo & Video Grid */}
      <div className="px-3 md:px-6 grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3.5">
        {visibleMedia.map((media) => {
          const isWished = wishlist.includes(media.itemId);
          return (
            <div
              key={`${media.itemId}-${media.id}`}
              onClick={() => setLightbox(media)}
              className="group relative aspect-[16/10] cursor-pointer overflow-hidden rounded-2xl border border-[#ebd9c5] bg-white shadow-sm"
            >
              <img
                src={media.thumbnail || media.url}
                alt={media.title || galleryTitle}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />

              {/* Top-left Photo / Video icon */}
              <div className="absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-md bg-black/55 text-white">
                {media.type === "video" ? (
                  <Film className="h-3.5 w-3.5" />
                ) : (
                  <ImageIcon className="h-3.5 w-3.5" />
                )}
              </div>

              {/* Top-right Heart */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleWishlist(media.itemId);
                }}
                aria-label="Save to wishlist"
                className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/45 text-white"
              >
                <Heart
                  className={`h-3.5 w-3.5 ${
                    isWished ? "fill-red-500 text-red-500" : "text-white"
                  }`}
                />
              </button>

              {/* Center Play Button & Duration for Videos */}
              {media.type === "video" && (
                <>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black/65 text-white ring-2 ring-white/80">
                      <Play className="h-5 w-5 fill-white ml-0.5" />
                    </div>
                  </div>
                  {media.duration && (
                    <span className="absolute bottom-2 right-2 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {media.duration}
                    </span>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Single Book CTA Button above footer */}
      {targetBookItem && targetBookItem.bookingEnabled !== false && (
        <div className="px-3 md:px-6 pt-1">
          <Link
            href={`/book/${targetBookItem.id}`}
            className="flex w-full items-center justify-center gap-2 rounded-full maroon-gradient py-3.5 text-sm sm:text-base font-extrabold text-white shadow-lg hover:opacity-95 transition"
          >
            <Calendar className="h-5 w-5 text-amber-200" />
            <span>{bookButtonLabel}</span>
            <ChevronRight className="h-5 w-5" />
          </Link>
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4">
          <button
            type="button"
            onClick={() => setLightbox(null)}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={lightbox.thumbnail || lightbox.url}
            alt={lightbox.title || ""}
            className="max-h-[75vh] max-w-full rounded-2xl object-contain"
          />
          {lightbox.title && (
            <div className="mt-3 text-center text-white">
              <div className="font-serif-display text-base font-bold">
                {lightbox.title}
              </div>
              {lightbox.type === "video" && (
                <div className="text-xs text-amber-300">
                  Video Preview ({lightbox.duration || "0:45"})
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
