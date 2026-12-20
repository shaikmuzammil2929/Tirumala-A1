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
    type: body.type || "decoration",
    theme: body.theme || "Traditional",
    badge: body.badge || undefined,
    originalPrice: Number(body.originalPrice) || Number(body.price) || 15000,
    price: Number(body.price) || 12000,
    rating: 4.9,
    reviewCount: 12,
    description: body.description || "Curated Tirumala A1 wedding service.",
    images: body.images?.length ? body.images : ["/images/hero-mandap.jpg"],
    includes: body.includes?.length
      ? body.includes
      : [{ icon: "Sparkles", label: "Complete Setup & Coordination" }],
    colors: body.colors?.length ? body.colors : ["Maroon & Gold", "Ivory & Rose"],
    customizations: body.customizations?.length ? body.customizations : ["Custom Floral Arch"],
    addOns: [],
    featured: Boolean(body.featured),
    popular: Boolean(body.popular),
    latest: true,
    active: true,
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
