"use client";

import React, { useState } from "react";
import { CheckCircle2, Sparkles } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { FloralBanner } from "@/components/FloralBanner";

export default function CustomPackagePage() {
  const { customer, setQuotes, showToast } = useApp();

  const [form, setForm] = useState({
    customerName: customer.name,
    customerPhone: customer.phone,
    customerEmail: customer.email,
    eventDate: "2027-03-12",
    venue: "Tirumala / Tirupati",
    decorationDesign: "Tirumala Floral Mandap Decor",
    mandapArrangement: "Golden Temple Mandapam",
    marriageHall: "Sri Venkateswara AC Kalyana Mandapam",
    accommodationRooms: 5,
    cateringMenu: "Authentic Telugu Vegetarian Banana-Leaf Feast",
    guestCount: 250,
    transport: "Bridal Sedan + 1 Guest Bus",
    photography: "Candid + 4K Cinematic Video",
    purohitService: true,
    poojaMaterials: true,
    nadaswaram: true,
    flowerArrangements: "Fresh Jasmine, Rose & Lotus Garlands",
    expectedBudget: 120000,
    additionalRequirements: "",
  });

  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/quotes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (data.quotes) setQuotes(data.quotes);
    setSubmittedId(data.quote?.id || "QT-999");
    showToast("Custom quotation request submitted!");
  };

  if (submittedId) {
    return (
      <div className="space-y-4 pb-8">
        <FloralBanner title="Custom Quotation Sent" showBack />
        <div className="mx-3 md:mx-auto max-w-lg rounded-3xl border border-[#ebd9c5] bg-white p-6 text-center shadow-md space-y-3">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <h2 className="font-serif-display text-xl font-extrabold text-[#800b25]">
            Quotation Request {submittedId} Received!
          </h2>
          <p className="text-xs sm:text-sm text-neutral-600">
            Our Tirumala wedding planner team will review your custom requirements and share an itemized quotation shortly.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-8">
      <FloralBanner
        title="Custom Wedding Package"
        subtitle="Build your own wedding package & get an instant quote"
        icon={<Sparkles className="h-6 w-6 text-amber-300" />}
        showBack
      />

      <form
        onSubmit={handleSubmit}
        className="mx-3 md:mx-auto max-w-3xl rounded-2xl border border-[#ebd9c5] bg-white p-4 sm:p-6 shadow-sm space-y-4 text-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="font-bold">Customer Name *</label>
            <input
              required
              value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
            />
          </div>
          <div>
            <label className="font-bold">Mobile Number *</label>
            <input
              required
              value={form.customerPhone}
              onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
            />
          </div>
          <div>
            <label className="font-bold">Wedding Date *</label>
            <input
              type="date"
              required
              value={form.eventDate}
              onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="font-bold">Decoration Design</label>
            <select
              value={form.decorationDesign}
              onChange={(e) => setForm({ ...form, decorationDesign: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
            >
              <option>Tirumala Floral Mandap Decor</option>
              <option>Royal Maroon &amp; Gold Stage</option>
              <option>Ivory &amp; Jasmine Garden Theme</option>
              <option>Budget Traditional Stage</option>
            </select>
          </div>
          <div>
            <label className="font-bold">Mandap Arrangement</label>
            <select
              value={form.mandapArrangement}
              onChange={(e) => setForm({ ...form, mandapArrangement: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
            >
              <option>Golden Temple Mandapam</option>
              <option>4-Pillar Traditional Mandap</option>
              <option>6-Pillar Royal Gopuram Mandap</option>
            </select>
          </div>
          <div>
            <label className="font-bold">Marriage Hall</label>
            <input
              value={form.marriageHall}
              onChange={(e) => setForm({ ...form, marriageHall: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
            />
          </div>
          <div>
            <label className="font-bold">Accommodation (Number of Rooms)</label>
            <input
              type="number"
              min={0}
              value={form.accommodationRooms}
              onChange={(e) =>
                setForm({ ...form, accommodationRooms: Number(e.target.value) })
              }
              className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
            />
          </div>
          <div>
            <label className="font-bold">Catering Menu</label>
            <select
              value={form.cateringMenu}
              onChange={(e) => setForm({ ...form, cateringMenu: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
            >
              <option>Authentic Telugu Vegetarian Banana-Leaf Feast</option>
              <option>Grand Royal Veg &amp; Sweets Buffet</option>
              <option>Multi-Cuisine Veg &amp; Non-Veg</option>
              <option>Not Required</option>
            </select>
          </div>
          <div>
            <label className="font-bold">Expected Guest Count</label>
            <input
              type="number"
              min={20}
              value={form.guestCount}
              onChange={(e) => setForm({ ...form, guestCount: Number(e.target.value) })}
              className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
            />
          </div>
          <div>
            <label className="font-bold">Transportation</label>
            <select
              value={form.transport}
              onChange={(e) => setForm({ ...form, transport: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
            >
              <option>Bridal Sedan + 1 Guest Bus</option>
              <option>Decorated Bridal Car Only</option>
              <option>VIP Fleet (3 Innovas + 2 Buses)</option>
              <option>Not Required</option>
            </select>
          </div>
          <div>
            <label className="font-bold">Photography &amp; Videography</label>
            <select
              value={form.photography}
              onChange={(e) => setForm({ ...form, photography: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
            >
              <option>Candid + 4K Cinematic Video</option>
              <option>Traditional Photo &amp; Video</option>
              <option>Full Drone + Pre-Wedding + Album</option>
              <option>Not Required</option>
            </select>
          </div>
        </div>

        {/* Traditional Ceremony Checkboxes */}
        <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#fffaf3] p-3 border border-[#ebd9c5]">
          <label className="flex items-center gap-2 font-bold">
            <input
              type="checkbox"
              checked={form.purohitService}
              onChange={(e) => setForm({ ...form, purohitService: e.target.checked })}
              className="accent-[#800b25]"
            />
            Purohit Services
          </label>
          <label className="flex items-center gap-2 font-bold">
            <input
              type="checkbox"
              checked={form.poojaMaterials}
              onChange={(e) => setForm({ ...form, poojaMaterials: e.target.checked })}
              className="accent-[#800b25]"
            />
            Pooja Materials
          </label>
          <label className="flex items-center gap-2 font-bold">
            <input
              type="checkbox"
              checked={form.nadaswaram}
              onChange={(e) => setForm({ ...form, nadaswaram: e.target.checked })}
              className="accent-[#800b25]"
            />
            Nadaswaram
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="font-bold">Flower Arrangements</label>
            <input
              value={form.flowerArrangements}
              onChange={(e) => setForm({ ...form, flowerArrangements: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
            />
          </div>
          <div>
            <label className="font-bold">Expected Budget (₹)</label>
            <input
              type="number"
              value={form.expectedBudget}
              onChange={(e) => setForm({ ...form, expectedBudget: Number(e.target.value) })}
              className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
            />
          </div>
        </div>

        <div>
          <label className="font-bold">Additional Requirements</label>
          <textarea
            rows={3}
            value={form.additionalRequirements}
            onChange={(e) =>
              setForm({ ...form, additionalRequirements: e.target.value })
            }
            placeholder="Share muhurtham timing, colour preferences, special rituals..."
            className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-full maroon-gradient py-3 text-sm font-extrabold text-white shadow-md"
        >
          Submit Custom Quotation Request →
        </button>
      </form>
    </div>
  );
}
