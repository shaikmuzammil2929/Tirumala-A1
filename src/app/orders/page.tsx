"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  Download,
  IndianRupee,
  Phone,
  ShoppingBag,
  X,
  XCircle,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { FloralBanner } from "@/components/FloralBanner";
import { Booking } from "@/lib/types";

type OrderTab = "all" | "upcoming" | "completed" | "cancelled";

export default function MyOrdersPage() {
  const { bookings, setBookings, settings, showToast } = useApp();
  const [activeTab, setActiveTab] = useState<OrderTab>("all");
  const [selectedOrder, setSelectedOrder] = useState<Booking | null>(null);

  const counts = useMemo(() => {
    const upcoming = bookings.filter(
      (b) => b.status !== "Booking Completed" && b.status !== "Cancelled"
    ).length;
    const completed = bookings.filter((b) => b.status === "Booking Completed").length;
    const cancelled = bookings.filter((b) => b.status === "Cancelled").length;
    return { all: bookings.length, upcoming, completed, cancelled };
  }, [bookings]);

  const filteredOrders = useMemo(() => {
    if (activeTab === "upcoming") {
      return bookings.filter(
        (b) => b.status !== "Booking Completed" && b.status !== "Cancelled"
      );
    }
    if (activeTab === "completed") {
      return bookings.filter((b) => b.status === "Booking Completed");
    }
    if (activeTab === "cancelled") {
      return bookings.filter((b) => b.status === "Cancelled");
    }
    return bookings;
  }, [bookings, activeTab]);

  const getStatusBadge = (status: Booking["status"]) => {
    switch (status) {
      case "Booking Confirmed":
      case "New Booking Request":
      case "Customer Contacted":
        return {
          label: status === "Booking Confirmed" ? "Confirmed" : "New Request",
          cls: "bg-emerald-600 text-white",
          icon: Calendar,
        };
      case "Under Review":
      case "Work in Progress":
        return {
          label: status === "Work in Progress" ? "In Progress" : "Under Review",
          cls: "bg-amber-500 text-white",
          icon: Clock,
        };
      case "Booking Completed":
        return {
          label: "Completed",
          cls: "bg-emerald-600 text-white",
          icon: CheckCircle2,
        };
      case "Cancelled":
      default:
        return {
          label: "Cancelled",
          cls: "bg-neutral-500 text-white",
          icon: XCircle,
        };
    }
  };

  const handleCancelRequest = async (orderId: string) => {
    try {
      const res = await fetch("/api/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, status: "Cancelled" }),
      });
      const data = await res.json();
      if (data.bookings) setBookings(data.bookings);
      setSelectedOrder((prev) =>
        prev && prev.id === orderId ? { ...prev, status: "Cancelled" } : prev
      );
      showToast(`Cancellation processed for ${orderId}`);
    } catch {
      showToast("Could not update order");
    }
  };

  const downloadInvoice = (order: Booking) => {
    const content = [
      `TIRUMALA A1 WEDDING PLANNER - BOOKING INVOICE`,
      `=============================================`,
      `Order ID: ${order.id}`,
      `Status: ${order.status}`,
      `Customer: ${order.customerName} (${order.customerPhone})`,
      `Bride & Groom: ${order.brideName} & ${order.groomName}`,
      `Event Date: ${order.eventDate} (${order.eventStartTime} - ${order.eventEndTime})`,
      `Venue: ${order.venueAddress}`,
      `---------------------------------------------`,
      ...order.items.map(
        (it) => `${it.name} (${it.code}) x${it.quantity} - ₹${it.price.toLocaleString("en-IN")}`
      ),
      `---------------------------------------------`,
      `Subtotal: ₹${order.subtotal.toLocaleString("en-IN")}`,
      `Discount: -₹${order.discount.toLocaleString("en-IN")}`,
      `Total Amount: ₹${order.totalAmount.toLocaleString("en-IN")}`,
      `Paid Amount: ₹${order.paidAmount.toLocaleString("en-IN")}`,
      `Pending Balance: ₹${order.pendingBalance.toLocaleString("en-IN")}`,
      `Payment Method: ${order.paymentMethod} (${order.paymentMode})`,
      `=============================================`,
      `Support: ${settings.phone} | ${settings.email}`,
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Invoice-${order.id.replace("#", "")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Invoice downloaded");
  };

  return (
    <div className="space-y-4 pb-6">
      <FloralBanner
        title="My Orders"
        subtitle="Track and manage your bookings"
        icon={<ClipboardList className="h-6 w-6 text-amber-300" />}
      />

      {/* Filter Tabs */}
      <div className="px-3 md:px-6">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {[
            { id: "all", label: `All Orders (${counts.all})`, icon: ShoppingBag },
            { id: "upcoming", label: `Upcoming (${counts.upcoming})`, icon: Calendar },
            { id: "completed", label: `Completed (${counts.completed})`, icon: CheckCircle2 },
            { id: "cancelled", label: `Cancelled (${counts.cancelled})`, icon: XCircle },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as OrderTab)}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? "maroon-gradient text-white border-[#800b25] shadow-sm"
                    : "bg-white text-[#3b131a] border-[#ebd9c5] hover:border-[#800b25]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders List */}
      <div className="px-3 md:px-6 space-y-3">
        {filteredOrders.map((order) => {
          const primaryItem = order.items[0];
          const badge = getStatusBadge(order.status);
          const StatusIcon = badge.icon;

          return (
            <div
              key={order.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-[#ebd9c5] bg-white p-3 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={primaryItem?.image || "/images/hero-mandap.jpg"}
                  alt={primaryItem?.name || order.id}
                  className="h-20 w-24 sm:h-24 sm:w-28 shrink-0 rounded-xl object-cover border border-[#ebd9c5]"
                />
                <div className="min-w-0 space-y-1">
                  <h3 className="font-serif-display text-sm sm:text-base font-extrabold text-[#3b131a] truncate">
                    {primaryItem?.name || "Wedding Booking"}
                  </h3>
                  <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-neutral-600">
                    <ClipboardList className="h-3.5 w-3.5 text-[#800b25] shrink-0" />
                    <span>Order ID: {order.id}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-neutral-600">
                    <Calendar className="h-3.5 w-3.5 text-[#800b25] shrink-0" />
                    <span>Event Date: {order.eventDate}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#3b131a]">
                    <IndianRupee className="h-3.5 w-3.5 text-[#800b25] shrink-0" />
                    <span>
                      Amount:{" "}
                      <span className="text-[#800b25]">
                        ₹{order.totalAmount.toLocaleString("en-IN")}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end justify-between gap-3 shrink-0">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] sm:text-xs font-bold ${badge.cls}`}
                >
                  <StatusIcon className="h-3 w-3" />
                  {badge.label}
                </span>

                <button
                  type="button"
                  onClick={() => setSelectedOrder(order)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#ebd9c5] bg-[#fffaf3] px-3 py-1.5 text-[11px] font-bold text-[#800b25] hover:bg-[#fcebef] transition"
                >
                  <span>View Details</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <div className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#fffaf3] border border-[#ebd9c5] shadow-2xl max-h-[90vh] overflow-y-auto p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#ebd9c5] pb-3">
              <div>
                <h2 className="font-serif-display text-lg font-extrabold text-[#800b25]">
                  Booking {selectedOrder.id}
                </h2>
                <p className="text-xs text-neutral-600">
                  Status: <span className="font-bold text-[#3b131a]">{selectedOrder.status}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-full p-1.5 hover:bg-[#fcebef]"
              >
                <X className="h-5 w-5 text-[#800b25]" />
              </button>
            </div>

            <div className="space-y-2 text-xs sm:text-sm">
              <div className="rounded-xl bg-white p-3 border border-[#ebd9c5] space-y-1">
                <div>
                  <span className="font-bold">Bride &amp; Groom:</span>{" "}
                  {selectedOrder.brideName} &amp; {selectedOrder.groomName}
                </div>
                <div>
                  <span className="font-bold">Event Date &amp; Time:</span>{" "}
                  {selectedOrder.eventDate} ({selectedOrder.eventStartTime} –{" "}
                  {selectedOrder.eventEndTime})
                </div>
                <div>
                  <span className="font-bold">Venue:</span> {selectedOrder.venueAddress}
                </div>
                <div>
                  <span className="font-bold">Guests:</span> {selectedOrder.guestCount}
                </div>
              </div>

              <div className="rounded-xl bg-white p-3 border border-[#ebd9c5] space-y-1.5">
                <div className="font-bold text-[#800b25]">Payment Summary</div>
                <div className="flex justify-between">
                  <span>Total Amount</span>
                  <span className="font-bold">
                    ₹{selectedOrder.totalAmount.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>Paid Amount ({selectedOrder.paymentMethod})</span>
                  <span className="font-bold">
                    ₹{selectedOrder.paidAmount.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between text-[#b91c1c] border-t border-[#ebd9c5] pt-1">
                  <span>Pending Balance</span>
                  <span className="font-extrabold">
                    ₹{selectedOrder.pendingBalance.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => downloadInvoice(selectedOrder)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full maroon-gradient px-4 py-2 text-xs font-bold text-white"
              >
                <Download className="h-4 w-4" />
                Download Invoice
              </button>
              <a
                href={`tel:${settings.phone}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#ebd9c5] bg-white px-4 py-2 text-xs font-bold text-[#800b25]"
              >
                <Phone className="h-4 w-4" />
                Contact Planner
              </a>
              {selectedOrder.status !== "Cancelled" &&
                selectedOrder.status !== "Booking Completed" && (
                  <button
                    type="button"
                    onClick={() => handleCancelRequest(selectedOrder.id)}
                    className="w-full rounded-full border border-red-200 bg-red-50 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                  >
                    Request Cancellation
                  </button>
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
