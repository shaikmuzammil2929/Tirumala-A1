import { NextRequest, NextResponse } from "next/server";
import { updateDb } from "@/lib/db";

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const { entity, data } = body as { entity: string; data: unknown };

  const updated = updateDb((db) => {
    switch (entity) {
      case "settings":
        return { ...db, settings: { ...db.settings, ...(data as object) } };
      case "customer":
        return { ...db, customer: { ...db.customer, ...(data as object) } };
      case "customersList":
        return { ...db, customersList: data as typeof db.customersList };
      case "coupons":
        return { ...db, coupons: data as typeof db.coupons };
      case "calendarBlocks":
        return { ...db, calendarBlocks: data as typeof db.calendarBlocks };
      case "categories":
        return { ...db, categories: data as typeof db.categories };
      case "banners":
        return { ...db, banners: data as typeof db.banners };
      case "gallery":
        return { ...db, gallery: data as typeof db.gallery };
      case "notifications":
        return { ...db, notifications: data as typeof db.notifications };
      default:
        return db;
    }
  });

  return NextResponse.json(updated);
}
