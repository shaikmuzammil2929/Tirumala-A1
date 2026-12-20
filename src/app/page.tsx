"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  CalendarCheck,
  Gift,
  Headphones,
  ShieldCheck,
  Sparkles,
  Tag,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { ProductCard } from "@/components/ProductCard";

export default function HomePage() {
  const { categories, items, banners, gallery, coupons } = useApp();
  const [activeSlide, setActiveSlide] = useState(0);

  const activeBanners = banners.filter((b) => b.active);
  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % activeBanners.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [activeBanners.length]);

  const currentBanner = activeBanners[activeSlide] || activeBanners[0];

  const topCategories = categories.filter((c) => c.active).slice(0, 8);
  const featuredPackages = items.filter((i) => i.active && i.featured);
  const popularDecorations = items.filter(
    (i) => i.active && i.type !== "package" && i.popular
  );
  const latestDesigns = items.filter((i) => i.active && i.latest).slice(0, 4);

  return (
    <div className="space-y-5 pb-6">
      {/* 1. Promotional Sliding Hero Banner */}
      {currentBanner && (
        <section className="relative overflow-hidden bg-[#fff5eb] border-b border-[#ebd9c5]">
          <div className="relative mx-auto grid grid-cols-1 md:grid-cols-12 items-center min-h-[210px] md:min-h-[280px]">
            <div className="relative z-10 col-span-7 md:col-span-6 p-4 md:p-8 bg-gradient-to-r from-[#fffaf3]/95 via-[#fffaf3]/85 to-transparent">
              <div className="inline-flex items-center gap-1 rounded-full bg-[#fcebef] px-2.5 py-0.5 text-[10px] font-bold text-[#800b25] border border-[#f5cfd8] mb-1.5">
                <Sparkles className="h-3 w-3" /> Tirumala Sacred Weddings
              </div>
              <h1 className="font-serif-display text-2xl sm:text-3xl md:text-4xl font-extrabold leading-tight text-[#800b25]">
                {currentBanner.title.split(" ").slice(0, 2).join(" ")}{" "}
                <span className="block text-[#b47b16]">
                  {currentBanner.title.split(" ").slice(2, 4).join(" ")}
                </span>
                <span className="block text-base sm:text-xl text-[#3b131a] font-bold mt-0.5">
                  {currentBanner.title.split(" ").slice(4).join(" ")}
                </span>
              </h1>
              <p className="mt-1.5 hidden sm:block text-xs md:text-sm text-neutral-600 max-w-md">
                {currentBanner.subtitle}
              </p>
              <Link
                href={currentBanner.ctaLink}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full maroon-gradient px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-md hover:opacity-95 transition"
              >
                {currentBanner.ctaText}
              </Link>

              <div className="mt-3 flex items-center gap-1.5">
                {activeBanners.map((b, idx) => (
                  <button
                    key={b.id}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
                    onClick={() => setActiveSlide(idx)}
                    className={`h-2 rounded-full transition-all ${
                      idx === activeSlide
                        ? "w-5 bg-[#800b25]"
                        : "w-2 bg-[#800b25]/30"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="absolute inset-y-0 right-0 w-[58%] md:static md:w-full md:col-span-6 h-full">
              <img
                src={currentBanner.image}
                alt={currentBanner.title}
                className="h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#fffaf3] via-[#fffaf3]/40 to-transparent md:hidden" />
            </div>
          </div>
        </section>
      )}

      {/* 2. Trust Indicators Bar */}
      <section className="px-3 md:px-6">
        <div className="grid grid-cols-4 gap-2 rounded-2xl border border-[#ebd9c5] bg-white p-2.5 sm:p-3.5 shadow-sm">
          {[
            { icon: ShieldCheck, label: "Trusted\nService" },
            { icon: Award, label: "Premium\nQuality" },
            { icon: CalendarCheck, label: "On-Time\nSetup" },
            { icon: Headphones, label: "Dedicated\nSupport" },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="flex flex-col sm:flex-row items-center justify-center gap-1.5 text-center sm:text-left"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#fcebef] text-[#800b25]">
                  <Icon className="h-4 w-4" />
                </div>
                <span className="whitespace-pre-line text-[10px] sm:text-xs font-bold leading-tight text-[#3b131a]">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Shop by Category */}
      <section className="px-3 md:px-6">
        <div className="mb-3 flex items-center justify-center gap-3">
          <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#d49b27] to-[#d49b27]" />
          <h2 className="font-serif-display text-lg sm:text-xl font-extrabold text-[#800b25]">
            Shop by Category
          </h2>
          <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#d49b27] to-[#d49b27]" />
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 sm:gap-3">
          {topCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group flex flex-col items-center text-center"
            >
              <div className="aspect-square w-full overflow-hidden rounded-2xl border border-[#ebd9c5] bg-white p-1 shadow-sm transition group-hover:border-[#800b25] group-hover:shadow-md">
                <img
                  src={cat.image}
                  alt={cat.shortName}
                  className="h-full w-full rounded-xl object-cover"
                />
              </div>
              <span className="mt-1.5 text-[10px] sm:text-xs font-bold leading-tight text-[#3b131a] group-hover:text-[#800b25]">
                {cat.shortName}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Featured Wedding Packages */}
      <section className="px-3 md:px-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex flex-1 items-center gap-2">
            <div className="h-[1px] w-6 sm:flex-1 bg-gradient-to-r from-transparent to-[#d49b27]" />
            <h2 className="font-serif-display text-lg sm:text-xl font-extrabold text-[#800b25]">
              Featured Wedding Packages
            </h2>
            <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#d49b27]" />
          </div>
          <Link
            href="/shop?category=packages"
            className="text-xs font-bold text-[#800b25] hover:underline shrink-0"
          >
            View All →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4">
          {featuredPackages.map((pkg) => (
            <ProductCard key={pkg.id} item={pkg} showRating={false} compact />
          ))}
        </div>
      </section>

      {/* 5. Custom Wedding Packages CTA Banner */}
      <section className="px-3 md:px-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-[#ebd9c5] bg-gradient-to-r from-[#fff8ee] via-[#fffdf9] to-[#fcebef]/60 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl maroon-gradient text-amber-300 shadow-md">
              <Gift className="h-7 w-7" />
            </div>
            <div>
              <h3 className="font-serif-display text-base sm:text-lg font-extrabold text-[#800b25]">
                Custom Wedding Packages
              </h3>
              <p className="text-xs text-neutral-600">
                Create your dream wedding with our tailored packages &amp; instant quotation
              </p>
            </div>
          </div>
          <Link
            href="/custom-package"
            className="w-full sm:w-auto text-center rounded-full gold-gradient px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#4a121b] shadow-sm border border-[#d49b27] hover:brightness-95 transition shrink-0"
          >
            Get Custom Quote →
          </Link>
        </div>
      </section>

      {/* 6. Popular Decoration Designs */}
      <section className="px-3 md:px-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-serif-display text-lg sm:text-xl font-extrabold text-[#800b25]">
            Popular Decorations &amp; Services
          </h2>
          <Link
            href="/shop?category=decorations"
            className="text-xs font-bold text-[#800b25] hover:underline"
          >
            Explore All →
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {popularDecorations.map((item) => (
            <ProductCard key={item.id} item={item} showRating />
          ))}
        </div>
      </section>

      {/* 7. Latest Designs & Special Offers */}
      <section className="px-3 md:px-6 space-y-3">
        <div className="rounded-2xl maroon-gradient p-4 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-400/20 text-amber-300">
              <Tag className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-semibold text-amber-200 uppercase tracking-wider">
                Special Wedding Offers
              </div>
              <div className="font-serif-display text-base sm:text-lg font-bold">
                {coupons[0]?.description || "10% OFF on Early Wedding Bookings"}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg border border-dashed border-amber-300 bg-white/10 px-3 py-1 text-xs font-extrabold tracking-widest text-amber-200">
              {coupons[0]?.code || "TIRUMALA10"}
            </span>
            <Link
              href="/shop"
              className="rounded-full gold-gradient px-3.5 py-1.5 text-xs font-extrabold text-[#3b131a]"
            >
              Book Now
            </Link>
          </div>
        </div>

        <div>
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="font-serif-display text-lg font-extrabold text-[#800b25]">
              Latest Designs
            </h2>
            <Link href="/gallery" className="text-xs font-bold text-[#800b25] hover:underline">
              Wedding Gallery →
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {latestDesigns.map((item) => (
              <ProductCard key={item.id} item={item} showRating />
            ))}
          </div>
        </div>
      </section>

      {/* 8. Gallery Strip */}
      <section className="px-3 md:px-6">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="font-serif-display text-lg font-extrabold text-[#800b25]">
            Recent Tirumala Weddings
          </h2>
          <Link href="/gallery" className="text-xs font-bold text-[#800b25] hover:underline">
            View Gallery →
          </Link>
        </div>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {gallery.slice(0, 6).map((g) => (
            <Link
              key={g.id}
              href="/gallery"
              className="group relative aspect-square overflow-hidden rounded-xl border border-[#ebd9c5]"
            >
              <img
                src={g.image}
                alt={g.title}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
