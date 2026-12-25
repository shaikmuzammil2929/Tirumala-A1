"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Crown } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { CategoryGalleryView } from "@/components/CategoryGalleryView";

function MandapContent() {
  const searchParams = useSearchParams();
  const initialView = searchParams.get("view") || undefined;
  const { items } = useApp();

  const mandapItems = items.filter(
    (i) => i.active && i.categorySlug === "mandap-designs"
  );

  return (
    <CategoryGalleryView
      bannerTitle="Mandap Designs"
      bannerSubtitle="Traditional & Modern Mandap Setups"
      bannerImage="/images/mandap-banner-bg.png"
      bannerIcon={<Crown className="h-6 w-6" />}
      galleryTitle="Mandap Designs Gallery"
      bookButtonLabel="Book This Mandap Design"
      items={mandapItems}
      initialItemId={initialView}
    />
  );
}

export default function MandapDesignsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading mandap designs...</div>}>
      <MandapContent />
    </Suspense>
  );
}
