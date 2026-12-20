"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Star,
  AlertCircle,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { FloralBanner } from "@/components/FloralBanner";

function BookContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const { items, customer, coupons, settings, setBookings, showToast } = useApp();

  const item = useMemo(
    () => items.find((i) => i.id === params.id) || items[0],
    [items, params.id]
  );

  const preselectedAddOnIds = (searchParams.get("addons") || "")
    .split(",")
    .filter(Boolean);
  const selectedColor = searchParams.get("color") || item?.colors[0] || "";

  const selectedAddOns = useMemo(
    () => (item ? item.addOns.filter((a) => preselectedAddOnIds.includes(a.id)) : []),
    [item, preselectedAddOnIds]
  );

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [eventDate, setEventDate] = useState("2027-02-14");
  const [startTime, setStartTime] = useState("07:30 AM");
  const [endTime, setEndTime] = useState("02:00 PM");
  const [availability, setAvailability] = useState<{
    available: boolean;
    reason: string;
  }>({
    available: true,
    reason: "Slot Available on Selected Date & Time",
  });

  // Step 2: Customer & Wedding Info
  const [customerName, setCustomerName] = useState(customer.name);
  const [customerPhone, setCustomerPhone] = useState(customer.phone);
  const [customerEmail, setCustomerEmail] = useState(customer.email);
  const [brideName, setBrideName] = useState("");
  const [groomName, setGroomName] = useState("");
  const [venueAddress, setVenueAddress] = useState(
    customer.addresses[0]?.venueName + ", " + customer.addresses[0]?.city
  );
  const [guestCount, setGuestCount] = useState(200);
  const [specialInstructions, setSpecialInstructions] = useState("");

  // Step 3: Payment & Coupon
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | undefined>(undefined);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [paymentMode, setPaymentMode] = useState<"Advance" | "Full">("Advance");
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "Card" | "Net Banking">("UPI");
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (!eventDate) return;
    fetch(`/api/bookings?date=${encodeURIComponent(eventDate)}`)
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.available === "boolean") {
          setAvailability({ available: d.available, reason: d.reason });
        }
      })
      .catch(() => {});
  }, [eventDate]);

  if (!item) return null;

  const addOnsTotal = selectedAddOns.reduce((s, a) => s + a.price, 0);
  const baseDiscount = Math.max(0, item.originalPrice - item.price);
  const discountPct =
    item.originalPrice > item.price
      ? Math.round((baseDiscount / item.originalPrice) * 100)
      : 0;
  const finalTotal = Math.max(0, item.price + addOnsTotal - couponDiscount);
  const advanceAmount = Math.round((finalTotal * settings.advancePercentage) / 100);
  const payableNow = paymentMode === "Advance" ? advanceAmount : finalTotal;

  const applyCoupon = () => {
    const found = coupons.find(
      (c) => c.active && c.code.toUpperCase() === couponInput.trim().toUpperCase()
    );
    if (!found) {
      showToast("Invalid or expired coupon code");
      return;
    }
    const disc =
      found.discountType === "percentage"
        ? Math.round(((item.price + addOnsTotal) * found.discountValue) / 100)
        : found.discountValue;
    setCouponDiscount(disc);
    setAppliedCoupon(found.code);
    showToast(`Coupon ${found.code} applied! Saved ₹${disc.toLocaleString("en-IN")}`);
  };

  const handleConfirmBooking = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          brideName: brideName || "Bride",
          groomName: groomName || "Groom",
          eventDate,
          eventStartTime: startTime,
          eventEndTime: endTime,
          venueAddress,
          guestCount,
          specialInstructions,
          items: [
            {
              itemId: item.id,
              name: item.name,
              code: item.code,
              image: item.images[0],
              price: item.price + addOnsTotal,
              quantity: 1,
              selectedColor,
              addOns: selectedAddOns,
            },
          ],
          subtotal: item.originalPrice + addOnsTotal,
          discount: baseDiscount + couponDiscount,
          couponCode: appliedCoupon,
          tax: 0,
          totalAmount: finalTotal,
          paidAmount: payableNow,
          paymentMethod,
          paymentMode,
        }),
      });
      const data = await res.json();
      if (data.bookings) setBookings(data.bookings);
      setConfirmedOrderId(data.booking?.id || "#TMA1299");
      showToast("Booking confirmed successfully!");
    } catch {
      showToast("Failed to submit booking");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrderId) {
    return (
      <div className="space-y-4 pb-8">
        <FloralBanner title="Booking Confirmed!" showBack />
        <div className="mx-3 md:mx-auto max-w-xl rounded-3xl border border-[#ebd9c5] bg-white p-6 text-center shadow-md space-y-3">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <h2 className="font-serif-display text-2xl font-extrabold text-[#800b25]">
            Thank You, {customerName}!
          </h2>
          <p className="text-sm text-neutral-600">
            Your wedding booking <span className="font-bold text-[#3b131a]">{confirmedOrderId}</span> for{" "}
            <span className="font-bold">{eventDate}</span> has been received.
          </p>
          <div className="rounded-2xl bg-[#fffaf3] p-4 text-left text-xs space-y-1 border border-[#ebd9c5]">
            <div className="flex justify-between">
              <span>Package:</span>
              <span className="font-bold">{item.name}</span>
            </div>
            <div className="flex justify-between">
              <span>Paid Now ({paymentMethod}):</span>
              <span className="font-bold text-emerald-700">
                ₹{payableNow.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Pending Balance:</span>
              <span className="font-bold text-[#b91c1c]">
                ₹{(finalTotal - payableNow).toLocaleString("en-IN")}
              </span>
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <Link
              href="/orders"
              className="flex-1 rounded-full maroon-gradient py-2.5 text-sm font-bold text-white"
            >
              View in My Orders
            </Link>
            <Link
              href="/"
              className="flex-1 rounded-full border border-[#ebd9c5] py-2.5 text-sm font-bold text-[#800b25]"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-8">
      <FloralBanner title="Book Your Package" showBack compact />

      <div className="px-3 md:px-6 space-y-4 max-w-3xl mx-auto">
        {/* Selected Package Header Card */}
        <div className="flex items-center gap-3 rounded-2xl border border-[#ebd9c5] bg-white p-3 shadow-sm">
          <img
            src={item.images[0]}
            alt={item.name}
            className="h-20 w-28 shrink-0 rounded-xl object-cover border border-[#ebd9c5]"
          />
          <div className="min-w-0">
            <h2 className="font-serif-display text-base sm:text-lg font-extrabold text-[#3b131a] truncate">
              {item.name}
            </h2>
            <div className="flex items-baseline gap-2">
              {item.originalPrice > item.price && (
                <span className="text-xs text-neutral-400 line-through">
                  ₹{item.originalPrice.toLocaleString("en-IN")}
                </span>
              )}
              <span className="text-lg font-extrabold text-[#b91c1c]">
                ₹{item.price.toLocaleString("en-IN")}
              </span>
            </div>
            {baseDiscount > 0 && (
              <span className="inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                Save ₹{baseDiscount.toLocaleString("en-IN")} ({discountPct}% OFF)
              </span>
            )}
            <div className="mt-1 flex items-center gap-1 text-xs">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span className="font-bold">{item.rating}</span>
              <span className="text-neutral-500">({item.reviewCount} Reviews)</span>
            </div>
          </div>
        </div>

        {/* 3-Step Stepper */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { num: 1, label: "Event Details" },
            { num: 2, label: "Your Information" },
            { num: 3, label: "Confirm Booking" },
          ].map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => setStep(s.num as 1 | 2 | 3)}
              className={`flex items-center justify-center gap-1.5 rounded-full border px-2 py-2 text-[11px] sm:text-xs font-bold transition ${
                step === s.num
                  ? "maroon-gradient text-white border-[#800b25] shadow-sm"
                  : "bg-white text-[#3b131a] border-[#ebd9c5]"
              }`}
            >
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-extrabold ${
                  step === s.num
                    ? "bg-white text-[#800b25]"
                    : "border border-[#800b25]/40 text-[#800b25]"
                }`}
              >
                {s.num}
              </span>
              <span className="truncate">{s.label}</span>
            </button>
          ))}
        </div>

        {/* Step 1: Event Details & Availability */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-[#800b25]">
                <Calendar className="h-5 w-5" />
                <h3 className="font-serif-display text-base font-extrabold">
                  Select Event Date &amp; Time
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#3b131a]">
                    Event Date <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#ebd9c5] bg-[#fffaf3] px-3 py-2 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#3b131a]">
                    Event Start Time <span className="text-red-600">*</span>
                  </label>
                  <div className="relative mt-1">
                    <Clock className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#800b25]" />
                    <select
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full rounded-xl border border-[#ebd9c5] bg-[#fffaf3] py-2 pl-8 pr-3 text-xs font-semibold"
                    >
                      {["05:30 AM", "07:30 AM", "09:00 AM", "11:00 AM", "04:00 PM", "06:30 PM"].map(
                        (t) => (
                          <option key={t}>{t}</option>
                        )
                      )}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-[#3b131a]">
                    Event End Time <span className="text-red-600">*</span>
                  </label>
                  <div className="relative mt-1">
                    <Clock className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#800b25]" />
                    <select
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full rounded-xl border border-[#ebd9c5] bg-[#fffaf3] py-2 pl-8 pr-3 text-xs font-semibold"
                    >
                      {["12:00 PM", "02:00 PM", "04:00 PM", "08:00 PM", "10:30 PM"].map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Check Slot Availability */}
            <div className="rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-sm space-y-2.5">
              <div className="flex items-center gap-2 text-[#800b25]">
                <Calendar className="h-5 w-5" />
                <h3 className="font-serif-display text-base font-extrabold">
                  Check Slot Availability
                </h3>
              </div>

              <div
                className={`flex items-center justify-center gap-2 rounded-xl p-3 text-xs sm:text-sm font-bold ${
                  availability.available
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "bg-red-50 text-red-800 border border-red-200"
                }`}
              >
                {availability.available ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
                )}
                <span>{availability.reason}</span>
              </div>
            </div>

            {/* Booking Summary */}
            <div className="rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-sm space-y-2 text-xs sm:text-sm">
              <div className="flex items-center gap-2 text-[#800b25] border-b border-[#f4e7d8] pb-2">
                <FileText className="h-5 w-5" />
                <h3 className="font-serif-display text-base font-extrabold">
                  Booking Summary
                </h3>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Package</span>
                <span className="font-bold text-[#3b131a]">{item.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Package Price</span>
                <span className="font-bold">
                  ₹{item.originalPrice.toLocaleString("en-IN")}
                </span>
              </div>
              {baseDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Discount ({discountPct}% OFF)</span>
                  <span>- ₹{baseDiscount.toLocaleString("en-IN")}</span>
                </div>
              )}
              {addOnsTotal > 0 && (
                <div className="flex justify-between text-[#800b25] font-semibold">
                  <span>Add-On Services ({selectedAddOns.length})</span>
                  <span>+ ₹{addOnsTotal.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="flex justify-between rounded-xl bg-[#fff8ee] px-3 py-2 text-base font-extrabold text-[#800b25] border border-[#f2e2cf]">
                <span>Total Amount</span>
                <span className="text-[#b91c1c]">
                  ₹{finalTotal.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={!availability.available}
              onClick={() => setStep(2)}
              className="w-full rounded-full maroon-gradient py-3 text-sm font-extrabold text-white shadow-md disabled:opacity-50"
            >
              Book Slot &amp; Continue →
            </button>
          </div>
        )}

        {/* Step 2: Your Information */}
        {step === 2 && (
          <div className="rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-sm space-y-3">
            <h3 className="font-serif-display text-base font-extrabold text-[#800b25]">
              Customer &amp; Wedding Venue Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold">Your Name *</label>
                <input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold">Mobile Number *</label>
                <input
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold">Bride Name *</label>
                <input
                  value={brideName}
                  onChange={(e) => setBrideName(e.target.value)}
                  placeholder="e.g. Lakshmi Priya"
                  className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold">Groom Name *</label>
                <input
                  value={groomName}
                  onChange={(e) => setGroomName(e.target.value)}
                  placeholder="e.g. Karthikeya Sharma"
                  className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="font-bold">Wedding Venue Address *</label>
                <input
                  value={venueAddress}
                  onChange={(e) => setVenueAddress(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold">Expected Guests</label>
                <input
                  type="number"
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold">Email</label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="font-bold">Special Instructions</label>
                <textarea
                  rows={2}
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="Any specific floral colours, muhurtham notes..."
                  className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-full border border-[#ebd9c5] px-5 py-2.5 text-xs font-bold text-[#800b25]"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="flex-1 rounded-full maroon-gradient py-2.5 text-sm font-bold text-white"
              >
                Continue to Payment →
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Confirm Booking & Payment Gateway */}
        {step === 3 && (
          <div className="rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-sm space-y-4">
            <h3 className="font-serif-display text-base font-extrabold text-[#800b25]">
              Payment &amp; Final Confirmation
            </h3>

            {/* Coupon */}
            <div className="flex gap-2">
              <input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Coupon code (try TIRUMALA10)"
                className="flex-1 rounded-xl border border-[#ebd9c5] px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={applyCoupon}
                className="rounded-xl maroon-gradient px-4 py-2 text-xs font-bold text-white"
              >
                Apply
              </button>
            </div>

            {/* Advance vs Full */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setPaymentMode("Advance")}
                className={`rounded-xl border p-3 text-left ${
                  paymentMode === "Advance"
                    ? "border-[#800b25] bg-[#fcebef]"
                    : "border-[#ebd9c5]"
                }`}
              >
                <div className="font-bold text-[#800b25]">
                  Pay {settings.advancePercentage}% Advance
                </div>
                <div className="text-base font-extrabold">
                  ₹{advanceAmount.toLocaleString("en-IN")}
                </div>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMode("Full")}
                className={`rounded-xl border p-3 text-left ${
                  paymentMode === "Full"
                    ? "border-[#800b25] bg-[#fcebef]"
                    : "border-[#ebd9c5]"
                }`}
              >
                <div className="font-bold text-[#800b25]">Pay Full Amount</div>
                <div className="text-base font-extrabold">
                  ₹{finalTotal.toLocaleString("en-IN")}
                </div>
              </button>
            </div>

            {/* Payment Method */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-neutral-700">Payment Method</div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {(["UPI", "Card", "Net Banking"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`flex items-center justify-center gap-1 rounded-xl border py-2.5 font-bold ${
                      paymentMethod === m
                        ? "maroon-gradient text-white border-[#800b25]"
                        : "border-[#ebd9c5] bg-[#fffaf3]"
                    }`}
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    <span>{m}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-full border border-[#ebd9c5] px-5 py-2.5 text-xs font-bold text-[#800b25]"
              >
                ← Back
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmBooking}
                className="flex-1 rounded-full maroon-gradient py-3 text-sm font-extrabold text-white shadow-md disabled:opacity-50"
              >
                {submitting
                  ? "Confirming..."
                  : `Confirm & Pay ₹${payableNow.toLocaleString("en-IN")}`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function BookPackagePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading booking...</div>}>
      <BookContent />
    </Suspense>
  );
}
