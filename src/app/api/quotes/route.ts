import { NextRequest, NextResponse } from "next/server";
import { updateDb } from "@/lib/db";
import { CustomQuoteRequest } from "@/lib/types";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const newQuote: CustomQuoteRequest = {
    id: `QT-${Math.floor(902 + Math.random() * 900)}`,
    customerName: body.customerName || "Guest Customer",
    customerPhone: body.customerPhone || "+91 98765 43210",
    customerEmail: body.customerEmail || "guest@example.com",
    eventDate: body.eventDate || "2027-02-20",
    venue: body.venue || "Tirumala / Tirupati",
    decorationDesign: body.decorationDesign || "Traditional Floral",
    mandapArrangement: body.mandapArrangement || "Temple Mandap",
    marriageHall: body.marriageHall || "Not Required",
    accommodationRooms: Number(body.accommodationRooms) || 0,
    cateringMenu: body.cateringMenu || "Telugu Vegetarian Feast",
    guestCount: Number(body.guestCount) || 200,
    transport: body.transport || "Bridal Car",
    photography: body.photography || "Candid + Video",
    purohitService: Boolean(body.purohitService),
    poojaMaterials: Boolean(body.poojaMaterials),
    nadaswaram: Boolean(body.nadaswaram),
    flowerArrangements: body.flowerArrangements || "Jasmine & Rose Garlands",
    expectedBudget: Number(body.expectedBudget) || 100000,
    additionalRequirements: body.additionalRequirements || "",
    status: "Pending",
    createdAt: new Date().toISOString(),
  };

  const updated = updateDb((db) => ({
    ...db,
    quotes: [newQuote, ...db.quotes],
  }));

  return NextResponse.json({ quote: newQuote, quotes: updated.quotes }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const { id, quotedAmount, adminNotes, status } = body;
  const updated = updateDb((db) => ({
    ...db,
    quotes: db.quotes.map((q) =>
      q.id === id
        ? {
            ...q,
            quotedAmount: quotedAmount !== undefined ? Number(quotedAmount) : q.quotedAmount,
            adminNotes: adminNotes !== undefined ? adminNotes : q.adminNotes,
            status: status ?? q.status,
          }
        : q
    ),
  }));
  return NextResponse.json({ quotes: updated.quotes });
}
