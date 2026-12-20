"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Camera,
  Check,
  ChevronLeft,
  Crown,
  Gift,
  Heart,
  Maximize2,
  PlusCircle,
  ShoppingCart,
  Star,
  CalendarCheck,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ProductCard } from "@/components/ProductCard";

function ProductDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const { items, wishlist, toggleWishlist, addToCart } = useApp();

  const item = useMemo(
    () => items.find((i) => i.id === params.id) || items[0],
    [items, params.id]
  );

  const [selectedColor, setSelectedColor] = useState(item?.colors[0] || "");
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  if (!item) return null;

  const isWished = wishlist.includes(item.id);
  const savings = Math.max(0, item.originalPrice - item.price);
  const discountPct =
    item.originalPrice > item.price
      ? Math.round((savings / item.originalPrice) * 100)
      : 0;

  const selectedAddOns = item.addOns.filter((a) => selectedAddOnIds.includes(a.id));
  const addOnsTotal = selectedAddOns.reduce((sum, a) => sum + a.price, 0);
  const totalPrice = item.price + addOnsTotal;

  const toggleAddOn = (id: string) => {
    setSelectedAddOnIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const relatedItems = items
    .filter((i) => i.id !== item.id && i.active)
    .slice(0, 4);

  const galleryThumbs = [
    item.images[0],
    item.images[1] || item.images[0],
    item.images[2] || item.images[0],
    item.images[3] || item.images[0],
    item.images[4] || item.images[0],
  ];

  const handleBookNow = () => {
    const qs = new URLSearchParams();
    if (selectedAddOnIds.length) qs.set("addons", selectedAddOnIds.join(","));
    if (selectedColor) qs.set("color", selectedColor);
    router.push(`/book/${item.id}?${qs.toString()}`);
  };

  return (
    <div className="space-y-4 pb-28">
      {/* Top Sub-Header */}
      <div className="flex items-center justify-between border-b border-[#ebd9c5] bg-[#fffaf3] px-3 py-2.5 md:px-6">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#3b131a] hover:text-[#800b25]"
        >
          <ChevronLeft className="h-5 w-5" />
          <span>{item.type === "package" ? "Package Details" : "Decoration Details"}</span>
        </button>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#fcebef] px-2.5 py-0.5 text-[10px] font-bold text-[#800b25]">
            Code: {item.code}
          </span>
          <button
            type="button"
            onClick={() => toggleWishlist(item.id)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#ebd9c5] bg-white"
          >
            <Heart
              className={`h-4 w-4 ${
                isWished ? "fill-[#800b25] text-[#800b25]" : "text-[#800b25]"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Photo Collage Grid (matching image copy 5.png) */}
      <div className="px-3 md:px-6">
        <div className="grid grid-cols-12 gap-2">
          {/* Main Large Image */}
          <div
            onClick={() => setLightboxIdx(0)}
            className="relative col-span-7 aspect-[4/3] cursor-pointer overflow-hidden rounded-2xl border border-[#ebd9c5] bg-[#f8efe3]"
          >
            <img
              src={item.images[0]}
              alt={item.name}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              aria-label="Fullscreen image"
              className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-lg bg-black/50 text-white"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
          </div>

          {/* Right Thumbnails + "+12 More Photos" */}
          <div className="col-span-5 grid grid-cols-2 gap-1.5">
            {galleryThumbs.slice(0, 3).map((img, idx) => (
              <div
                key={idx}
                onClick={() => setLightboxIdx(idx)}
                className="aspect-square cursor-pointer overflow-hidden rounded-xl border border-[#ebd9c5] bg-[#f8efe3]"
              >
                <img src={img} alt="" className="h-full w-full object-cover" />
              </div>
            ))}
            <button
              type="button"
              onClick={() => setLightboxIdx(0)}
              className="relative aspect-square overflow-hidden rounded-xl maroon-gradient text-white flex flex-col items-center justify-center p-1 text-center"
            >
              <Camera className="h-4 w-4 text-amber-300" />
              <span className="mt-0.5 text-[11px] font-extrabold">+12</span>
              <span className="text-[9px] leading-tight text-amber-100">More Photos</span>
            </button>
          </div>
        </div>
      </div>

      {/* Title, Rating & Price */}
      <div className="px-3 md:px-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h1 className="font-serif-display text-xl sm:text-2xl font-extrabold text-[#3b131a]">
              {item.name}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 font-bold text-[#3b131a]">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {item.rating}{" "}
                <span className="font-normal text-neutral-500">
                  ({item.reviewCount} Reviews)
                </span>
              </span>
              {item.highlightTag && (
                <>
                  <span className="text-neutral-300">|</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#fff3d6] px-2.5 py-0.5 text-[11px] font-bold text-[#8b5a00]">
                    <Crown className="h-3 w-3 text-amber-600" />
                    {item.highlightTag}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="text-right">
            {item.originalPrice > item.price && (
              <div className="text-xs text-neutral-400 line-through">
                ₹{item.originalPrice.toLocaleString("en-IN")}
              </div>
            )}
            <div className="text-2xl font-extrabold text-[#b91c1c]">
              ₹{item.price.toLocaleString("en-IN")}
            </div>
            {savings > 0 && (
              <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                Save ₹{savings.toLocaleString("en-IN")} ({discountPct}% OFF)
              </span>
            )}
          </div>
        </div>

        <p className="mt-3 text-xs sm:text-sm leading-relaxed text-neutral-600">
          {item.description}
        </p>
      </div>

      {/* Package Includes */}
      <div className="px-3 md:px-6">
        <div className="rounded-2xl border border-[#ebd9c5] bg-white p-3.5 shadow-sm">
          <div className="mb-3 flex items-center gap-2 border-b border-[#f4e7d8] pb-2">
            <Gift className="h-5 w-5 text-[#800b25]" />
            <h2 className="font-serif-display text-base font-extrabold text-[#800b25]">
              Package Includes
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {item.includes.map((inc, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 rounded-xl bg-[#fffaf3] p-2 border border-[#f2e2cf]"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#fcebef] text-[#b47b16]">
                  <CategoryIcon name={inc.icon} className="h-4 w-4" />
                </div>
                <span className="text-[11px] font-bold leading-tight text-[#3b131a]">
                  {inc.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Colour Combinations & Customisation Options */}
      {item.colors.length > 0 && (
        <div className="px-3 md:px-6">
          <div className="rounded-2xl border border-[#ebd9c5] bg-white p-3.5 shadow-sm space-y-2.5">
            <h3 className="font-serif-display text-sm font-extrabold text-[#800b25]">
              Available Colour Combinations
            </h3>
            <div className="flex flex-wrap gap-2">
              {item.colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedColor(c)}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold border transition ${
                    selectedColor === c
                      ? "maroon-gradient text-white border-[#800b25]"
                      : "bg-[#fffaf3] text-[#3b131a] border-[#ebd9c5]"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add-On Services (Optional) */}
      {item.addOns.length > 0 && (
        <div className="px-3 md:px-6">
          <div className="rounded-2xl border border-[#ebd9c5] bg-white p-3.5 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <PlusCircle className="h-5 w-5 text-[#d97706]" />
              <h2 className="font-serif-display text-base font-extrabold text-[#800b25]">
                Add-On Services{" "}
                <span className="text-xs font-normal text-neutral-500">(Optional)</span>
              </h2>
            </div>

            <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
              {item.addOns.map((addon) => {
                const checked = selectedAddOnIds.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddOn(addon.id)}
                    className={`flex w-32 shrink-0 flex-col items-center rounded-2xl border p-2 text-center transition ${
                      checked
                        ? "border-[#800b25] bg-[#fcebef]/60 shadow-sm"
                        : "border-[#ebd9c5] bg-[#fffaf3]"
                    }`}
                  >
                    <img
                      src={addon.image}
                      alt={addon.name}
                      className="h-16 w-full rounded-xl object-cover"
                    />
                    <span className="mt-1.5 text-[11px] font-bold text-[#3b131a] line-clamp-2 min-h-[28px]">
                      {addon.name}
                    </span>
                    <span className="text-xs font-extrabold text-[#b91c1c]">
                      + ₹{addon.price.toLocaleString("en-IN")}
                    </span>
                    <div
                      className={`mt-1.5 flex h-5 w-5 items-center justify-center rounded border ${
                        checked
                          ? "maroon-gradient border-[#800b25] text-white"
                          : "border-[#c7a98d] bg-white"
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Related Recommendations */}
      <div className="px-3 md:px-6">
        <h2 className="mb-2.5 font-serif-display text-base sm:text-lg font-extrabold text-[#800b25]">
          Related Decorations &amp; Packages
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {relatedItems.map((rel) => (
            <ProductCard key={rel.id} item={rel} showRating compact />
          ))}
        </div>
      </div>

      {/* Sticky Bottom Price & Action Bar */}
      <div className="fixed bottom-16 left-0 right-0 z-30 border-t border-[#ebd9c5] bg-white/95 backdrop-blur-md px-3 py-2.5 shadow-lg">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2">
          <div>
            <div className="text-[10px] font-semibold text-neutral-500">
              Total Package Price
            </div>
            <div className="text-xl font-extrabold text-[#b91c1c]">
              ₹{totalPrice.toLocaleString("en-IN")}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => addToCart(item, selectedAddOns, selectedColor)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#800b25] bg-[#fcebef] px-4 py-2 text-xs sm:text-sm font-bold text-[#800b25] hover:bg-[#f7d8e0]"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>Add to Cart</span>
            </button>
            <button
              type="button"
              onClick={handleBookNow}
              className="inline-flex items-center gap-1.5 rounded-full maroon-gradient px-5 py-2 text-xs sm:text-sm font-bold text-white shadow-md hover:opacity-95"
            >
              <CalendarCheck className="h-4 w-4" />
              <span>Book Now</span>
            </button>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxIdx !== null && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4">
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={item.images[lightboxIdx % item.images.length]}
            alt={item.name}
            className="max-h-[75vh] max-w-full rounded-2xl object-contain"
          />
          <div className="mt-4 flex gap-2 overflow-x-auto">
            {item.images.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setLightboxIdx(i)}
                className={`h-14 w-16 overflow-hidden rounded-lg border-2 ${
                  i === lightboxIdx ? "border-amber-400" : "border-transparent opacity-60"
                }`}
              >
                <img src={img} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProductDetailsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading details...</div>}>
      <ProductDetailsContent />
    </Suspense>
  );
}
