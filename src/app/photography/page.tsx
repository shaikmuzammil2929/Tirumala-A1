"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Camera } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { CategoryGalleryView } from "@/components/CategoryGalleryView";

function PhotographyContent() {
  const searchParams = useSearchParams();
  const initialView = searchParams.get("view") || undefined;
  const { items } = useApp();

  const photoItems = items.filter(
    (i) => i.active && i.categorySlug === "photography"
  );

  return (
    <CategoryGalleryView
      bannerTitle="Photography"
      bannerSubtitle="Candid, Traditional, Pre-Wedding & 4K Cinematic Drone"
      bannerImage="/images/photography-banner-bg.png"
      bannerIcon={<Camera className="h-6 w-6" />}
      galleryTitle="Photography Gallery"
      bookButtonLabel="Book Photography Service"
      items={photoItems}
      initialItemId={initialView}
    />
  );
}

export default function PhotographyPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading photography...</div>}>
      <PhotographyContent />
    </Suspense>
  );
}
