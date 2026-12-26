import { NextRequest, NextResponse } from "next/server";
import { updateDb } from "@/lib/db";
import { CatalogItem } from "@/lib/types";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const newItem: CatalogItem = {
    id: `item-${Date.now()}`,
    code: body.code || `TMA-${Math.floor(100 + Math.random() * 899)}`,
    name: body.name,
    categorySlug: body.categorySlug || "decorations",
    subcategory: body.subcategory || "Stage Decor",
    type: body.type || "decoration",
    packageTier: body.packageTier,
    theme: body.theme || "Traditional",
    badge: body.badge || undefined,
    originalPrice: Number(body.originalPrice) || 0,
    price: Number(body.price) || 0,
    rating: 4.9,
    reviewCount: 12,
    description: body.description || "Curated Tirumala A1 wedding service.",
    images: body.images?.length ? body.images : ["/images/hero-slide-2.png"],
    bannerImage: body.bannerImage || body.images?.[0] || "/images/hero-slide-2.png",
    media: body.media?.length
      ? body.media
      : [
          {
            id: `m-${Date.now()}`,
            type: "photo",
            url: body.images?.[0] || "/images/hero-slide-2.png",
            title: body.name,
          },
        ],
    includes: body.includes?.length
      ? body.includes
      : [{ icon: "Sparkles", label: "Complete Setup & Coordination" }],
    includedServiceKeys: body.includedServiceKeys || [],
    colors: body.colors?.length ? body.colors : ["Maroon & Gold", "Ivory & Rose"],
    customizations: body.customizations?.length ? body.customizations : ["Custom Floral Arch"],
    addOns: [],
    bookingEnabled: body.bookingEnabled !== undefined ? Boolean(body.bookingEnabled) : true,
    featured: Boolean(body.featured),
    popular: Boolean(body.popular),
    latest: true,
    active: body.active !== undefined ? Boolean(body.active) : true,
  };

  const updated = updateDb((db) => ({
    ...db,
    items: [newItem, ...db.items],
  }));
  return NextResponse.json({ item: newItem, items: updated.items }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const updated = updateDb((db) => ({
    ...db,
    items: db.items.map((item) =>
      item.id === body.id ? { ...item, ...body } : item
    ),
  }));
  return NextResponse.json({ items: updated.items });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const updated = updateDb((db) => ({
    ...db,
    items: db.items.filter((item) => item.id !== id),
  }));
  return NextResponse.json({ items: updated.items });
}
