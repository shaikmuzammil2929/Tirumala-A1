import { NextRequest, NextResponse } from "next/server";
import { readDb, updateDb } from "@/lib/db";
import { Booking, BookingStatus } from "@/lib/types";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");
  const db = readDb();

  if (date) {
    const blocked = db.calendarBlocks.find((b) => b.date === date);
    const sameDayBookings = db.bookings.filter(
      (b) => b.eventDate === date && b.status !== "Cancelled"
    );
    const isAvailable = !blocked && sameDayBookings.length < 3;
    return NextResponse.json({
      date,
      available: isAvailable,
      reason: blocked
        ? blocked.reason
        : sameDayBookings.length >= 3
        ? "Maximum slots booked for this date"
        : "Slot Available on Selected Date & Time",
      existingBookingsCount: sameDayBookings.length,
    });
  }

  return NextResponse.json({ bookings: db.bookings });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const nextId = `BK-${Math.floor(1039 + Math.random() * 8000)}`;

  const newBooking: Booking = {
    id: nextId,
    customerId: body.customerId || "cust-1",
    customerName: body.customerName || "Ravi Kumar",
    customerEmail: body.customerEmail || "ravi.kumar@example.com",
    customerPhone: body.customerPhone || "+91 98765 43210",
    customerWhatsapp: body.customerWhatsapp || body.customerPhone || "+91 98765 43210",
    brideName: body.brideName || "Bride",
    groomName: body.groomName || "Groom",
    eventDate: body.eventDate,
    eventStartTime: body.eventStartTime || "08:00 AM",
    eventEndTime: body.eventEndTime || "02:00 PM",
    venueAddress: body.venueAddress || "Tirumala / Tirupati",
    guestCount: Number(body.guestCount) || 200,
    specialInstructions: body.specialInstructions || "",
    items: body.items || [],
    subtotal: Number(body.subtotal) || 0,
    discount: Number(body.discount) || 0,
    couponCode: body.couponCode,
    tax: Number(body.tax) || 0,
    totalAmount: Number(body.totalAmount) || 0,
    paidAmount: Number(body.paidAmount) || 0,
    pendingBalance: Math.max(
      0,
      (Number(body.totalAmount) || 0) - (Number(body.paidAmount) || 0)
    ),
    paymentMethod: body.paymentMethod || "UPI",
    paymentMode: body.paymentMode || "Advance",
    status: "New Booking Request",
    createdAt: new Date().toISOString(),
  };

  const updated = updateDb((db) => ({
    ...db,
    bookings: [newBooking, ...db.bookings],
    notifications: [
      {
        id: `notif-${Date.now()}`,
        title: `Booking Received (${newBooking.id})`,
        message: `Your booking for ${newBooking.eventDate} is pending confirmation.`,
        type: "booking",
        read: false,
        createdAt: new Date().toISOString(),
      },
      ...db.notifications,
    ],
  }));

  return NextResponse.json({ booking: newBooking, bookings: updated.bookings }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const { id, status, internalNotes, paidAmount, eventDate, venueAddress } = body as {
    id: string;
    status?: BookingStatus;
    internalNotes?: string;
    paidAmount?: number;
    eventDate?: string;
    venueAddress?: string;
  };

  let updatedBooking: Booking | undefined;
  const updated = updateDb((db) => ({
    ...db,
    bookings: db.bookings.map((b) => {
      if (b.id !== id) return b;
      const nextPaid = paidAmount !== undefined ? paidAmount : b.paidAmount;
      updatedBooking = {
        ...b,
        status: status ?? b.status,
        internalNotes: internalNotes ?? b.internalNotes,
        paidAmount: nextPaid,
        pendingBalance: Math.max(0, b.totalAmount - nextPaid),
        eventDate: eventDate ?? b.eventDate,
        venueAddress: venueAddress ?? b.venueAddress,
      };
      return updatedBooking;
    }),
    notifications: status
      ? [
          {
            id: `notif-${Date.now()}`,
            title: `Order ${id} Updated`,
            message: `Booking status changed to ${status}.`,
            type: "update",
            read: false,
            createdAt: new Date().toISOString(),
          },
          ...db.notifications,
        ]
      : db.notifications,
  }));

  return NextResponse.json({ booking: updatedBooking, bookings: updated.bookings });
}
