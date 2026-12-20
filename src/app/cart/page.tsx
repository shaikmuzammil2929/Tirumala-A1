"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingCart,
  Tag,
  Trash2,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { FloralBanner } from "@/components/FloralBanner";

export default function CartPage() {
  const {
    cart,
    updateCartQty,
    removeFromCart,
    clearCart,
    coupons,
    customer,
    settings,
    setBookings,
    showToast,
  } = useApp();

  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [appliedCode, setAppliedCode] = useState<string | undefined>(undefined);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [eventDate, setEventDate] = useState("2027-02-18");
  const [venue, setVenue] = useState(customer.addresses[0]?.venueName || "Tirumala");
  const [brideName, setBrideName] = useState("");
  const [groomName, setGroomName] = useState("");
  const [paymentMode, setPaymentMode] = useState<"Advance" | "Full">("Advance");
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "Card" | "Net Banking">("UPI");
  const [orderDone, setOrderDone] = useState<string | null>(null);

  const subtotal = cart.reduce((sum, entry) => {
    const addOnSum = entry.selectedAddOns.reduce((a, b) => a + b.price, 0);
    return sum + (entry.item.price + addOnSum) * entry.quantity;
  }, 0);

  const total = Math.max(0, subtotal - discount);
  const advanceAmt = Math.round((total * settings.advancePercentage) / 100);
  const payNow = paymentMode === "Advance" ? advanceAmt : total;

  const handleApplyCoupon = () => {
    const found = coupons.find(
      (c) => c.active && c.code.toUpperCase() === couponCode.trim().toUpperCase()
    );
    if (!found) {
      showToast("Invalid coupon code");
      return;
    }
    const d =
      found.discountType === "percentage"
        ? Math.round((subtotal * found.discountValue) / 100)
        : found.discountValue;
    setDiscount(d);
    setAppliedCode(found.code);
    showToast(`Applied ${found.code}!`);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: customer.phone,
        brideName: brideName || "Bride",
        groomName: groomName || "Groom",
        eventDate,
        venueAddress: venue,
        items: cart.map((c) => ({
          itemId: c.item.id,
          name: c.item.name,
          code: c.item.code,
          image: c.item.images[0],
          price: c.item.price,
          quantity: c.quantity,
          selectedColor: c.selectedColor,
          addOns: c.selectedAddOns,
        })),
        subtotal,
        discount,
        couponCode: appliedCode,
        totalAmount: total,
        paidAmount: payNow,
        paymentMethod,
        paymentMode,
      }),
    });
    const data = await res.json();
    if (data.bookings) setBookings(data.bookings);
    setOrderDone(data.booking?.id || "#TMA1300");
    clearCart();
    setCheckoutOpen(false);
    showToast("Cart booking submitted!");
  };

  if (orderDone) {
    return (
      <div className="space-y-4 pb-8">
        <FloralBanner title="Booking Confirmed!" />
        <div className="mx-3 md:mx-auto max-w-md rounded-3xl border border-[#ebd9c5] bg-white p-6 text-center space-y-3 shadow-md">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <h2 className="font-serif-display text-xl font-extrabold text-[#800b25]">
            Order {orderDone} Placed!
          </h2>
          <p className="text-xs text-neutral-600">
            All selected wedding services have been booked for {eventDate}.
          </p>
          <Link
            href="/orders"
            className="inline-block rounded-full maroon-gradient px-6 py-2.5 text-xs font-bold text-white"
          >
            Track in My Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-8">
      <FloralBanner
        title="Shopping Cart"
        subtitle="Review your selected decorations, services & packages"
        icon={<ShoppingCart className="h-6 w-6 text-amber-300" />}
      />

      <div className="px-3 md:px-6 max-w-4xl mx-auto">
        {cart.length === 0 ? (
          <div className="rounded-2xl border border-[#ebd9c5] bg-white p-10 text-center space-y-3">
            <ShoppingCart className="mx-auto h-10 w-10 text-[#800b25]/40" />
            <h2 className="font-serif-display text-lg font-bold text-[#800b25]">
              Your cart is empty
            </h2>
            <Link
              href="/shop"
              className="inline-block rounded-full maroon-gradient px-5 py-2 text-xs font-bold text-white"
            >
              Explore Wedding Services
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Cart Items */}
            <div className="lg:col-span-7 space-y-3">
              {cart.map((entry) => {
                const addOnSum = entry.selectedAddOns.reduce((a, b) => a + b.price, 0);
                const unitPrice = entry.item.price + addOnSum;

                return (
                  <div
                    key={entry.cartKey}
                    className="flex gap-3 rounded-2xl border border-[#ebd9c5] bg-white p-3 shadow-sm"
                  >
                    <img
                      src={entry.item.images[0]}
                      alt={entry.item.name}
                      className="h-20 w-24 shrink-0 rounded-xl object-cover border border-[#ebd9c5]"
                    />
                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-serif-display text-sm font-extrabold text-[#3b131a]">
                            {entry.item.name}
                          </h3>
                          {entry.selectedColor && (
                            <p className="text-[10px] text-neutral-500">
                              Theme: {entry.selectedColor}
                            </p>
                          )}
                          {entry.selectedAddOns.length > 0 && (
                            <p className="text-[10px] text-[#800b25] font-semibold">
                              + {entry.selectedAddOns.map((a) => a.name).join(", ")}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(entry.cartKey)}
                          className="text-neutral-400 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-sm font-extrabold text-[#b91c1c]">
                          ₹{(unitPrice * entry.quantity).toLocaleString("en-IN")}
                        </span>
                        <div className="flex items-center gap-2 rounded-full border border-[#ebd9c5] bg-[#fffaf3] px-2 py-0.5">
                          <button
                            type="button"
                            onClick={() => updateCartQty(entry.cartKey, -1)}
                            className="p-0.5 text-[#800b25]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="text-xs font-bold px-1">{entry.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(entry.cartKey, 1)}
                            className="p-0.5 text-[#800b25]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Summary & Checkout */}
            <div className="lg:col-span-5 space-y-3">
              <div className="rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-sm space-y-3">
                <h3 className="font-serif-display text-base font-extrabold text-[#800b25]">
                  Booking Estimate
                </h3>

                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#800b25]" />
                    <input
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Coupon (TIRUMALA10)"
                      className="w-full rounded-xl border border-[#ebd9c5] py-2 pl-8 pr-3 text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="rounded-xl maroon-gradient px-3.5 py-2 text-xs font-bold text-white"
                  >
                    Apply
                  </button>
                </div>

                <div className="space-y-1.5 text-xs border-t border-[#f4e7d8] pt-2.5">
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Subtotal</span>
                    <span className="font-bold">₹{subtotal.toLocaleString("en-IN")}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Coupon Discount ({appliedCode})</span>
                      <span>- ₹{discount.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-extrabold text-[#800b25] border-t border-[#f4e7d8] pt-2">
                    <span>Estimated Total</span>
                    <span className="text-[#b91c1c]">₹{total.toLocaleString("en-IN")}</span>
                  </div>
                </div>

                {!checkoutOpen ? (
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    className="w-full rounded-full maroon-gradient py-3 text-sm font-extrabold text-white shadow-md"
                  >
                    Proceed to Booking →
                  </button>
                ) : (
                  <form onSubmit={handlePlaceOrder} className="space-y-2.5 border-t border-[#ebd9c5] pt-3 text-xs">
                    <div>
                      <label className="font-bold">Wedding Date *</label>
                      <input
                        type="date"
                        required
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-1.5"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        placeholder="Bride Name"
                        value={brideName}
                        onChange={(e) => setBrideName(e.target.value)}
                        className="rounded-xl border border-[#ebd9c5] px-3 py-1.5"
                      />
                      <input
                        placeholder="Groom Name"
                        value={groomName}
                        onChange={(e) => setGroomName(e.target.value)}
                        className="rounded-xl border border-[#ebd9c5] px-3 py-1.5"
                      />
                    </div>
                    <input
                      placeholder="Wedding Venue Address"
                      value={venue}
                      onChange={(e) => setVenue(e.target.value)}
                      className="w-full rounded-xl border border-[#ebd9c5] px-3 py-1.5"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={paymentMode}
                        onChange={(e) => setPaymentMode(e.target.value as "Advance" | "Full")}
                        className="rounded-xl border border-[#ebd9c5] px-2 py-1.5 font-bold"
                      >
                        <option value="Advance">
                          {settings.advancePercentage}% Advance (₹{advanceAmt.toLocaleString("en-IN")})
                        </option>
                        <option value="Full">
                          Full (₹{total.toLocaleString("en-IN")})
                        </option>
                      </select>
                      <select
                        value={paymentMethod}
                        onChange={(e) =>
                          setPaymentMethod(e.target.value as "UPI" | "Card" | "Net Banking")
                        }
                        className="rounded-xl border border-[#ebd9c5] px-2 py-1.5 font-bold"
                      >
                        <option value="UPI">UPI</option>
                        <option value="Card">Debit/Credit Card</option>
                        <option value="Net Banking">Net Banking</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-full maroon-gradient py-2.5 text-sm font-extrabold text-white"
                    >
                      Confirm &amp; Pay ₹{payNow.toLocaleString("en-IN")}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
