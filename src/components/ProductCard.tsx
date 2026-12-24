"use client";

import Link from "next/link";
import { CalendarCheck, Heart, Star } from "lucide-react";
import { CatalogItem } from "@/lib/types";
import { useApp } from "@/context/AppContext";

interface ProductCardProps {
  item: CatalogItem;
  showRating?: boolean;
  compact?: boolean;
}

export function ProductCard({
  item,
  showRating = true,
  compact = false,
}: ProductCardProps) {
  const { wishlist, toggleWishlist } = useApp();
  const isWished = wishlist.includes(item.id);

  const detailHref =
    item.categorySlug === "decorations"
      ? `/decorations?view=${item.id}`
      : item.categorySlug === "mandap-designs"
      ? `/mandap-designs?view=${item.id}`
      : item.categorySlug === "photography"
      ? `/photography?view=${item.id}`
      : `/packages`;

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#ebd9c5] bg-white shadow-sm transition hover:shadow-md">
      {/* Ribbon Badge */}
      {item.badge && (
        <div
          className={`absolute left-0 top-2.5 z-10 rounded-r-full px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm ${
            item.badge === "Best Value" || item.badge === "Royal"
              ? "bg-gradient-to-r from-[#8b0c28] to-[#b5163a]"
              : "bg-gradient-to-r from-[#a11231] to-[#d97706]"
          }`}
        >
          {item.badge}
        </div>
      )}

      {/* Wishlist Heart */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          toggleWishlist(item.id);
        }}
        aria-label={isWished ? "Remove from wishlist" : "Add to wishlist"}
        className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 shadow-sm transition hover:scale-105"
      >
        <Heart
          className={`h-4 w-4 ${
            isWished ? "fill-[#8b0c28] text-[#8b0c28]" : "text-[#8b0c28]"
          }`}
        />
      </button>

      {/* Image */}
      <Link href={detailHref} className="block overflow-hidden">
        <div className="aspect-[16/10] w-full overflow-hidden bg-[#f8efe3]">
          <img
            src={item.images[0]}
            alt={item.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        </div>
      </Link>

      {/* Content (No prices on customer-facing UI per SOW) */}
      <div className={`flex flex-1 flex-col justify-between ${compact ? "p-2.5" : "p-3"}`}>
        <div>
          <Link href={detailHref}>
            <h3
              className={`font-serif-display font-bold text-[#3b131a] line-clamp-1 hover:text-[#8b0c28] ${
                compact ? "text-xs sm:text-sm" : "text-sm sm:text-base"
              }`}
            >
              {item.name}
            </h3>
          </Link>
          <p className="mt-0.5 text-[11px] text-neutral-500 line-clamp-1">
            {item.description}
          </p>

          {showRating && (
            <div className="mt-1 flex items-center gap-1 text-[11px] font-medium text-neutral-600">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span className="font-bold text-neutral-800">{item.rating}</span>
              <span className="text-neutral-400">({item.reviewCount})</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          <Link
            href={detailHref}
            className="flex items-center justify-center rounded-full bg-[#fcebef] px-2 py-1.5 text-[11px] font-bold text-[#8b0c28] border border-[#f5cfd8] transition hover:bg-[#f9dce3]"
          >
            View Details
          </Link>
          <Link
            href={`/book/${item.id}`}
            className="flex items-center justify-center gap-1 rounded-full maroon-gradient px-2 py-1.5 text-[11px] font-bold text-white shadow-sm transition hover:opacity-95"
          >
            <CalendarCheck className="h-3 w-3 shrink-0" />
            <span>Book Now</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
