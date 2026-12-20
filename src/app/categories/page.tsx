"use client";

import Link from "next/link";
import { CalendarPlus } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { FloralBanner } from "@/components/FloralBanner";
import { CategoryIcon } from "@/components/CategoryIcon";

export default function CategoriesPage() {
  const { categories } = useApp();
  const activeCategories = categories
    .filter((c) => c.active)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <div className="space-y-4 pb-6">
      <FloralBanner
        title="Categories"
        subtitle="Explore our complete range of wedding services"
      />

      <div className="px-3 md:px-6">
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 sm:gap-4">
          {activeCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#ebd9c5] bg-white p-1.5 shadow-sm transition hover:border-[#800b25] hover:shadow-md"
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#fff5eb]">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="mt-1.5 flex items-center justify-center gap-1 rounded-xl bg-[#fff8ee] px-1.5 py-1.5 text-center border border-[#f2e2cf]">
                <CategoryIcon
                  name={cat.iconName}
                  className="h-3.5 w-3.5 shrink-0 text-[#800b25]"
                />
                <span className="text-[10px] sm:text-xs font-bold text-[#3b131a] line-clamp-1">
                  {cat.shortName}
                </span>
              </div>
            </Link>
          ))}

          {/* Custom Packages Tile (matches bottom-right of image copy 2.png) */}
          <Link
            href="/custom-package"
            className="group flex flex-col overflow-hidden rounded-2xl border border-[#ebd9c5] bg-white p-1.5 shadow-sm transition hover:border-[#800b25] hover:shadow-md"
          >
            <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#fff5eb]">
              <img
                src="/images/hero-mandap.jpg"
                alt="Custom Packages"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
            </div>
            <div className="mt-1.5 flex items-center justify-center gap-1 rounded-xl bg-[#fcebef] px-1.5 py-1.5 text-center border border-[#f5cfd8]">
              <CalendarPlus className="h-3.5 w-3.5 shrink-0 text-[#800b25]" />
              <span className="text-[10px] sm:text-xs font-bold text-[#800b25] line-clamp-1">
                Custom Packages
              </span>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
