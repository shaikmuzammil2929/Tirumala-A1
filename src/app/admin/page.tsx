"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  ClipboardList,
  Download,
  Gift,
  LayoutDashboard,
  Package,
  Plus,
  Settings,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  Users,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { BookingStatus, CategorySlug } from "@/lib/types";

type AdminTab =
  | "dashboard"
  | "bookings"
  | "catalog"
  | "quotes"
  | "calendar"
  | "coupons"
  | "settings";

const STATUS_OPTIONS: BookingStatus[] = [
  "Pending Confirmation",
  "Confirmed",
  "Preparation in Progress",
  "Ready for Event",
  "Completed",
  "Cancelled",
];

export default function AdminPanelPage() {
  const {
    bookings,
    setBookings,
    items,
    setItems,
    categories,
    quotes,
    setQuotes,
    calendarBlocks,
    setCalendarBlocks,
    coupons,
    setCoupons,
    settings,
    setSettings,
    staff,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>("dashboard");
  const [newItemName, setNewItemName] = useState("");
  const [newItemPrice, setNewItemPrice] = useState(25000);
  const [newItemCat, setNewItemCat] = useState<CategorySlug>("decorations");
  const [newBlockDate, setNewBlockDate] = useState("2027-02-01");
  const [newBlockReason, setNewBlockReason] = useState("Full Capacity");
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponVal, setNewCouponVal] = useState(15);

  const totalRevenue = bookings
    .filter((b) => b.status !== "Cancelled")
    .reduce((s, b) => s + b.totalAmount, 0);
  const totalPaid = bookings.reduce((s, b) => s + b.paidAmount, 0);
  const totalPending = bookings.reduce((s, b) => s + b.pendingBalance, 0);
  const upcomingCount = bookings.filter(
    (b) => b.status !== "Completed" && b.status !== "Cancelled"
  ).length;

  const updateBookingStatus = async (id: string, status: BookingStatus) => {
    const res = await fetch("/api/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const data = await res.json();
    if (data.bookings) setBookings(data.bookings);
    showToast(`Updated ${id} → ${status}`);
  };

  const handleAddCatalogItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    const res = await fetch("/api/catalog", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newItemName,
        price: newItemPrice,
        originalPrice: Math.round(newItemPrice * 1.2),
        categorySlug: newItemCat,
        type: newItemCat === "packages" ? "package" : "decoration",
      }),
    });
    const data = await res.json();
    if (data.items) setItems(data.items);
    setNewItemName("");
    showToast("New item published to catalogue!");
  };

  const handleDeleteItem = async (id: string) => {
    const res = await fetch(`/api/catalog?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (data.items) setItems(data.items);
    showToast("Item removed");
  };

  const handleUpdateQuote = async (id: string, quotedAmount: number, status: "Quoted" | "Accepted") => {
    const res = await fetch("/api/quotes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, quotedAmount, status }),
    });
    const data = await res.json();
    if (data.quotes) setQuotes(data.quotes);
    showToast(`Quote ${id} updated`);
  };

  const handleAddCalendarBlock = async () => {
    const next = [
      ...calendarBlocks,
      { id: `blk-${Date.now()}`, date: newBlockDate, reason: newBlockReason, maxCapacity: 0 },
    ];
    setCalendarBlocks(next);
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "calendarBlocks", data: next }),
    });
    showToast(`Blocked date ${newBlockDate}`);
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode.trim()) return;
    const next = [
      ...coupons,
      {
        id: `cpn-${Date.now()}`,
        code: newCouponCode.toUpperCase(),
        discountType: "percentage" as const,
        discountValue: newCouponVal,
        minAmount: 10000,
        validUntil: "2027-12-31",
        usageLimit: 100,
        usedCount: 0,
        active: true,
        description: `${newCouponVal}% OFF on wedding bookings`,
      },
    ];
    setCoupons(next);
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "coupons", data: next }),
    });
    setNewCouponCode("");
    showToast("Coupon created!");
  };

  const exportBookingsCsv = () => {
    const header = "OrderID,Customer,EventDate,Venue,Total,Paid,Pending,Status\n";
    const rows = bookings
      .map(
        (b) =>
          `"${b.id}","${b.customerName}","${b.eventDate}","${b.venueAddress}",${b.totalAmount},${b.paidAmount},${b.pendingBalance},"${b.status}"`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tirumala-bookings-report.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported CSV report");
  };

  return (
    <div className="min-h-screen bg-[#fcf6ee]">
      {/* Top Admin Bar */}
      <header className="maroon-gradient text-white px-4 py-3 shadow-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold hover:bg-white/25"
            >
              <ArrowLeft className="h-4 w-4" />
              Customer App
            </Link>
            <div>
              <h1 className="font-serif-display text-lg sm:text-xl font-extrabold">
                Tirumala A1 — Admin Control Panel
              </h1>
              <p className="text-[11px] text-amber-200">
                Bookings, Catalogue, Quotations, Calendar, Revenue &amp; Settings
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={exportBookingsCsv}
            className="inline-flex items-center gap-1.5 rounded-full gold-gradient px-4 py-1.5 text-xs font-extrabold text-[#3b131a]"
          >
            <Download className="h-4 w-4" />
            Export Revenue &amp; Booking CSV
          </button>
        </div>
      </header>

      {/* Admin Navigation Tabs */}
      <div className="border-b border-[#ebd9c5] bg-white px-4 py-2">
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
            { id: "bookings", label: `Bookings (${bookings.length})`, icon: ClipboardList },
            { id: "catalog", label: `Catalogue (${items.length})`, icon: Package },
            { id: "quotes", label: `Custom Quotes (${quotes.length})`, icon: Sparkles },
            { id: "calendar", label: "Wedding Calendar", icon: Calendar },
            { id: "coupons", label: "Offers & Coupons", icon: Tag },
            { id: "settings", label: "Staff & Settings", icon: Settings },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as AdminTab)}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  tab === t.id
                    ? "maroon-gradient text-white"
                    : "text-[#3b131a] hover:bg-[#fcebef]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Workspace */}
      <div className="mx-auto max-w-7xl p-4 space-y-6">
        {tab === "dashboard" && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { label: "Total Revenue", val: `₹${totalRevenue.toLocaleString("en-IN")}`, sub: "Confirmed & active" },
                { label: "Advance / Paid Received", val: `₹${totalPaid.toLocaleString("en-IN")}`, sub: "Collected online/UPI" },
                { label: "Pending Balances", val: `₹${totalPending.toLocaleString("en-IN")}`, sub: "Due before muhurtham" },
                { label: "Upcoming Weddings", val: String(upcomingCount), sub: `${bookings.length} total bookings` },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-sm"
                >
                  <div className="text-xs font-semibold text-neutral-500">{kpi.label}</div>
                  <div className="mt-1 text-2xl font-extrabold text-[#800b25]">{kpi.val}</div>
                  <div className="mt-0.5 text-[11px] text-neutral-500">{kpi.sub}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-sm">
                <h2 className="font-serif-display text-base font-extrabold text-[#800b25] mb-3">
                  Recent Bookings
                </h2>
                <div className="space-y-2 text-xs">
                  {bookings.slice(0, 5).map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between rounded-xl bg-[#fffaf3] p-2.5 border border-[#f2e2cf]"
                    >
                      <div>
                        <span className="font-bold text-[#800b25]">{b.id}</span> —{" "}
                        <span className="font-semibold">{b.customerName}</span> ({b.eventDate})
                      </div>
                      <span className="font-bold">₹{b.totalAmount.toLocaleString("en-IN")}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-sm">
                <h2 className="font-serif-display text-base font-extrabold text-[#800b25] mb-3">
                  Best-Selling Packages &amp; Decorations
                </h2>
                <div className="space-y-2 text-xs">
                  {items.slice(0, 5).map((i) => (
                    <div
                      key={i.id}
                      className="flex items-center justify-between rounded-xl bg-[#fffaf3] p-2.5 border border-[#f2e2cf]"
                    >
                      <div className="flex items-center gap-2">
                        <Gift className="h-4 w-4 text-[#800b25]" />
                        <span className="font-bold">{i.name}</span>
                      </div>
                      <span className="text-neutral-600">{i.reviewCount} bookings</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {tab === "bookings" && (
          <div className="rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-sm overflow-x-auto">
            <h2 className="font-serif-display text-lg font-extrabold text-[#800b25] mb-3">
              Booking Management
            </h2>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#ebd9c5] text-[#800b25]">
                  <th className="py-2 pr-3">ID</th>
                  <th className="py-2 pr-3">Customer &amp; Couple</th>
                  <th className="py-2 pr-3">Event Date</th>
                  <th className="py-2 pr-3">Total / Paid</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f4e7d8]">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 pr-3 font-bold text-[#800b25]">{b.id}</td>
                    <td className="py-3 pr-3">
                      <div className="font-bold">{b.customerName}</div>
                      <div className="text-[11px] text-neutral-500">
                        {b.brideName} &amp; {b.groomName} • {b.venueAddress}
                      </div>
                    </td>
                    <td className="py-3 pr-3">{b.eventDate}</td>
                    <td className="py-3 pr-3">
                      <div className="font-bold">₹{b.totalAmount.toLocaleString("en-IN")}</div>
                      <div className="text-[10px] text-emerald-700">
                        Paid: ₹{b.paidAmount.toLocaleString("en-IN")}
                      </div>
                    </td>
                    <td className="py-3">
                      <select
                        value={b.status}
                        onChange={(e) =>
                          updateBookingStatus(b.id, e.target.value as BookingStatus)
                        }
                        className="rounded-lg border border-[#ebd9c5] bg-[#fffaf3] px-2 py-1 text-xs font-bold"
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "catalog" && (
          <div className="space-y-4">
            <form
              onSubmit={handleAddCatalogItem}
              className="rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-sm flex flex-wrap items-end gap-3 text-xs"
            >
              <div className="flex-1 min-w-[200px]">
                <label className="font-bold">New Decoration / Package Name</label>
                <input
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="e.g. Lotus Temple Mandap"
                  className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold">Category</label>
                <select
                  value={newItemCat}
                  onChange={(e) => setNewItemCat(e.target.value as CategorySlug)}
                  className="mt-1 block rounded-xl border border-[#ebd9c5] px-3 py-2"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold">Selling Price (₹)</label>
                <input
                  type="number"
                  value={newItemPrice}
                  onChange={(e) => setNewItemPrice(Number(e.target.value))}
                  className="mt-1 block w-32 rounded-xl border border-[#ebd9c5] px-3 py-2"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl maroon-gradient px-4 py-2 font-bold text-white"
              >
                <Plus className="h-4 w-4" />
                Add Item
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#ebd9c5] bg-white p-3 shadow-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={item.images[0]}
                      alt={item.name}
                      className="h-14 w-16 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-xs truncate">{item.name}</div>
                      <div className="text-[10px] text-neutral-500">
                        {item.code} • ₹{item.price.toLocaleString("en-IN")}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteItem(item.id)}
                    className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "quotes" && (
          <div className="space-y-3">
            {quotes.map((q) => (
              <div
                key={q.id}
                className="rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-sm flex flex-col sm:flex-row justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="font-bold text-sm text-[#800b25]">
                    {q.id} — {q.customerName} ({q.customerPhone})
                  </div>
                  <div>
                    Event: {q.eventDate} • Venue: {q.venue} • Guests: {q.guestCount}
                  </div>
                  <div className="text-neutral-600">
                    Decor: {q.decorationDesign} | Mandap: {q.mandapArrangement} | Rooms:{" "}
                    {q.accommodationRooms} | Budget: ₹{q.expectedBudget.toLocaleString("en-IN")}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="rounded-full bg-[#fcebef] px-3 py-1 font-bold text-[#800b25]">
                    {q.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleUpdateQuote(q.id, q.expectedBudget, "Quoted")}
                    className="rounded-full maroon-gradient px-3 py-1.5 font-bold text-white"
                  >
                    Send Quote
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "calendar" && (
          <div className="rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-sm space-y-4 text-xs">
            <h2 className="font-serif-display text-base font-extrabold text-[#800b25]">
              Wedding Calendar &amp; Blocked Dates
            </h2>
            <div className="flex flex-wrap gap-2">
              <input
                type="date"
                value={newBlockDate}
                onChange={(e) => setNewBlockDate(e.target.value)}
                className="rounded-xl border border-[#ebd9c5] px-3 py-2"
              />
              <input
                value={newBlockReason}
                onChange={(e) => setNewBlockReason(e.target.value)}
                placeholder="Reason"
                className="rounded-xl border border-[#ebd9c5] px-3 py-2"
              />
              <button
                type="button"
                onClick={handleAddCalendarBlock}
                className="rounded-xl maroon-gradient px-4 py-2 font-bold text-white"
              >
                Block Date
              </button>
            </div>
            <div className="space-y-2">
              {calendarBlocks.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between rounded-xl bg-[#fffaf3] p-3 border border-[#ebd9c5]"
                >
                  <div>
                    <span className="font-bold text-[#800b25]">{b.date}</span> — {b.reason}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "coupons" && (
          <div className="space-y-4 text-xs">
            <form
              onSubmit={handleAddCoupon}
              className="rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-sm flex flex-wrap gap-2 items-end"
            >
              <div>
                <label className="font-bold">Coupon Code</label>
                <input
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value)}
                  placeholder="MUHURTHAM15"
                  className="mt-1 block rounded-xl border border-[#ebd9c5] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold">Discount %</label>
                <input
                  type="number"
                  value={newCouponVal}
                  onChange={(e) => setNewCouponVal(Number(e.target.value))}
                  className="mt-1 block w-24 rounded-xl border border-[#ebd9c5] px-3 py-2"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl maroon-gradient px-4 py-2 font-bold text-white"
              >
                Create Coupon
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {coupons.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-[#ebd9c5] bg-white p-3.5 shadow-sm"
                >
                  <div className="font-extrabold text-[#800b25] text-sm">{c.code}</div>
                  <div className="text-neutral-600">{c.description}</div>
                  <div className="mt-1 text-[11px] text-neutral-500">
                    Used {c.usedCount} / {c.usageLimit}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "settings" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
            <div className="rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-sm space-y-3">
              <h2 className="font-serif-display text-base font-extrabold text-[#800b25] flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" /> Website &amp; Business Settings
              </h2>
              <div>
                <label className="font-bold">Business Phone</label>
                <input
                  value={settings.phone}
                  onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold">WhatsApp Number</label>
                <input
                  value={settings.whatsapp}
                  onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold">Office Address</label>
                <input
                  value={settings.officeAddress}
                  onChange={(e) =>
                    setSettings({ ...settings, officeAddress: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
                />
              </div>
              <button
                type="button"
                onClick={async () => {
                  await fetch("/api/admin", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ entity: "settings", data: settings }),
                  });
                  showToast("Website settings saved!");
                }}
                className="rounded-full maroon-gradient px-5 py-2 font-bold text-white"
              >
                Save Settings
              </button>
            </div>

            <div className="rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-sm space-y-3">
              <h2 className="font-serif-display text-base font-extrabold text-[#800b25] flex items-center gap-2">
                <Users className="h-4 w-4" /> Staff &amp; Role-Based Access
              </h2>
              <div className="space-y-2">
                {staff.map((st) => (
                  <div
                    key={st.id}
                    className="flex items-center justify-between rounded-xl bg-[#fffaf3] p-2.5 border border-[#f2e2cf]"
                  >
                    <div>
                      <div className="font-bold">{st.name}</div>
                      <div className="text-[11px] text-neutral-500">{st.email}</div>
                    </div>
                    <span className="rounded-full bg-[#fcebef] px-2.5 py-0.5 text-[11px] font-bold text-[#800b25]">
                      {st.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
