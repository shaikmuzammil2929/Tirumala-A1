"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ChevronDown,
  LayoutGrid,
  MoreHorizontal,
  SlidersHorizontal,
  Store,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { FloralBanner } from "@/components/FloralBanner";
import { ProductCard } from "@/components/ProductCard";
import { CategoryIcon } from "@/components/CategoryIcon";

function ShopContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("category") || "all";
  const initialQ = searchParams.get("q") || "";

  const { categories, items, searchQuery } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCat);
  const [sortBy, setSortBy] = useState<"popular" | "price-asc" | "price-desc" | "latest">("popular");
  const [showAllCats, setShowAllCats] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState<string>("All");
  const [selectedType, setSelectedType] = useState<string>("All");
  const [maxPrice, setMaxPrice] = useState<number>(250000);

  const effectiveQuery = (searchQuery || initialQ).trim().toLowerCase();

  const quickTabs = [
    { slug: "all", label: "All", icon: "LayoutGrid" },
    { slug: "packages", label: "Packages", icon: "Gift" },
    { slug: "decorations", label: "Decorations", icon: "Flower2" },
    { slug: "mandap-designs", label: "Mandap Designs", icon: "Crown" },
    { slug: "catering", label: "Catering", icon: "UtensilsCrossed" },
    { slug: "pooja-items", label: "Pooja Items", icon: "Flame" },
    { slug: "transport", label: "Transport", icon: "Car" },
  ];

  const filteredItems = useMemo(() => {
    let list = items.filter((i) => i.active);

    if (selectedCategory !== "all") {
      list = list.filter((i) => i.categorySlug === selectedCategory);
    }

    if (effectiveQuery) {
      list = list.filter(
        (i) =>
          i.name.toLowerCase().includes(effectiveQuery) ||
          i.code.toLowerCase().includes(effectiveQuery) ||
          i.description.toLowerCase().includes(effectiveQuery) ||
          i.theme.toLowerCase().includes(effectiveQuery)
      );
    }

    if (selectedTheme !== "All") {
      list = list.filter((i) => i.theme === selectedTheme);
    }

    if (selectedType !== "All") {
      list = list.filter((i) => i.type === selectedType);
    }

    list = list.filter((i) => i.price <= maxPrice);

    switch (sortBy) {
      case "price-asc":
        return [...list].sort((a, b) => a.price - b.price);
      case "price-desc":
        return [...list].sort((a, b) => b.price - a.price);
      case "latest":
        return [...list].sort((a, b) => Number(b.latest) - Number(a.latest));
      default:
        return [...list].sort((a, b) => b.reviewCount - a.reviewCount);
    }
  }, [items, selectedCategory, effectiveQuery, selectedTheme, selectedType, maxPrice, sortBy]);

  const activeCategoryName =
    selectedCategory === "all"
      ? "All Packages & Services"
      : categories.find((c) => c.slug === selectedCategory)?.name || "Results";

  return (
    <div className="space-y-4 pb-6">
      {/* Maroon Floral Shop Header */}
      <FloralBanner
        title="Shop"
        subtitle="Browse & Book Wedding Services and Packages"
        icon={<Store className="h-6 w-6 text-amber-300" />}
      />

      {/* Horizontal Category Filter Pills */}
      <div className="px-3 md:px-6">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {quickTabs.map((tab) => {
            const isActive = selectedCategory === tab.slug;
            return (
              <button
                key={tab.slug}
                type="button"
                onClick={() => setSelectedCategory(tab.slug)}
                className={`flex shrink-0 flex-col items-center justify-center rounded-2xl border px-3 py-2 min-w-[74px] transition ${
                  isActive
                    ? "maroon-gradient text-white border-[#800b25] shadow-md"
                    : "bg-white text-[#3b131a] border-[#ebd9c5] hover:border-[#800b25]"
                }`}
              >
                {tab.slug === "all" ? (
                  <LayoutGrid className="h-5 w-5" />
                ) : (
                  <CategoryIcon name={tab.icon} className="h-5 w-5" />
                )}
                <span className="mt-1 text-[10px] font-bold whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setShowAllCats(!showAllCats)}
            className="flex shrink-0 flex-col items-center justify-center rounded-2xl border border-[#ebd9c5] bg-white px-3 py-2 min-w-[68px] text-[#3b131a] hover:border-[#800b25]"
          >
            <MoreHorizontal className="h-5 w-5" />
            <span className="mt-1 text-[10px] font-bold">More</span>
          </button>
        </div>

        {/* Expanded all 12 categories */}
        {showAllCats && (
          <div className="mt-2 flex flex-wrap gap-1.5 rounded-2xl border border-[#ebd9c5] bg-white p-3 shadow-sm">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.slug);
                  setShowAllCats(false);
                }}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  selectedCategory === cat.slug
                    ? "maroon-gradient text-white"
                    : "bg-[#fcebef] text-[#800b25] hover:bg-[#f7d8e0]"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Count, Sort By & Filter Button */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 md:px-6">
        <h2 className="font-serif-display text-base sm:text-lg font-extrabold text-[#800b25]">
          {activeCategoryName}{" "}
          <span className="text-sm font-bold text-[#3b131a]">({filteredItems.length})</span>
        </h2>

        <div className="flex items-center gap-2">
          <div className="relative flex items-center">
            <span className="mr-1.5 text-xs font-semibold text-neutral-600 hidden sm:inline">
              Sort By:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="appearance-none rounded-xl border border-[#ebd9c5] bg-white py-1.5 pl-3 pr-7 text-xs font-bold text-[#3b131a] focus:outline-none focus:border-[#800b25]"
            >
              <option value="popular">Popular</option>
              <option value="latest">Latest Designs</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-[#800b25]" />
          </div>

          <button
            type="button"
            onClick={() => setFilterOpen(!filterOpen)}
            aria-label="Toggle filters"
            className="flex h-8 w-8 items-center justify-center rounded-xl maroon-gradient text-white shadow-sm"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Filter Drawer / Panel */}
      {filterOpen && (
        <div className="mx-3 md:mx-6 rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-serif-display text-sm font-bold text-[#800b25]">
              Filter Decorations &amp; Packages
            </h3>
            <button
              type="button"
              onClick={() => setFilterOpen(false)}
              className="text-neutral-500 hover:text-[#800b25]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">
                Wedding Theme
              </label>
              <select
                value={selectedTheme}
                onChange={(e) => setSelectedTheme(e.target.value)}
                className="w-full rounded-xl border border-[#ebd9c5] px-3 py-1.5 text-xs font-semibold"
              >
                {["All", "Traditional", "Royal", "Temple", "Floral", "Modern"].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">
                Listing Type
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full rounded-xl border border-[#ebd9c5] px-3 py-1.5 text-xs font-semibold"
              >
                <option value="All">All Types</option>
                <option value="package">Wedding Packages</option>
                <option value="decoration">Decorations &amp; Mandaps</option>
                <option value="service">Individual Services</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">
                Max Price: ₹{maxPrice.toLocaleString("en-IN")}
              </label>
              <input
                type="range"
                min={5000}
                max={250000}
                step={5000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#800b25]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setSelectedTheme("All");
                setSelectedType("All");
                setMaxPrice(250000);
              }}
              className="rounded-full border border-[#ebd9c5] px-3 py-1 text-xs font-bold text-[#800b25]"
            >
              Reset Filters
            </button>
          </div>
        </div>
      )}

      {/* Product Grid */}
      <div className="px-3 md:px-6">
        {filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-[#ebd9c5] bg-white p-10 text-center">
            <p className="font-serif-display text-lg font-bold text-[#800b25]">
              No matching packages or decorations found
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Try clearing your filters or search query.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {filteredItems.map((item) => (
              <ProductCard key={item.id} item={item} showRating />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading shop...</div>}>
      <ShopContent />
    </Suspense>
  );
}
