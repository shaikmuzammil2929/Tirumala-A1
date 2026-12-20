"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  CalendarCheck,
  ChevronRight,
  Gift,
  Headphones,
  LogOut,
  Mail,
  MapPin,
  Percent,
  Phone,
  Settings,
  ShoppingBag,
  Star,
  User,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { FloralBanner } from "@/components/FloralBanner";

type ActiveModal =
  | null
  | "editProfile"
  | "offers"
  | "addresses"
  | "reviews"
  | "support"
  | "notifications"
  | "auth";

export default function AccountPage() {
  const {
    customer,
    setCustomer,
    coupons,
    notifications,
    setNotifications,
    settings,
    isLoggedIn,
    setIsLoggedIn,
    showToast,
  } = useApp();

  const [modal, setModal] = useState<ActiveModal>(null);
  const [editName, setEditName] = useState(customer.name);
  const [editEmail, setEditEmail] = useState(customer.email);
  const [editPhone, setEditPhone] = useState(customer.phone);
  const [authPhone, setAuthPhone] = useState("+91 98765 43210");
  const [authOtp, setAuthOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated = { ...customer, name: editName, email: editEmail, phone: editPhone };
    setCustomer(updated);
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "customer", data: updated }),
    }).catch(() => {});
    setModal(null);
    showToast("Profile updated successfully");
  };

  const menuCards = [
    {
      title: "My Orders",
      subtitle: "View your order history",
      icon: ShoppingBag,
      href: "/orders",
    },
    {
      title: "My Bookings",
      subtitle: "Check your bookings",
      icon: CalendarCheck,
      href: "/orders",
    },
    {
      title: "My Offers",
      subtitle: "Exclusive offers for you",
      icon: Percent,
      onClick: () => setModal("offers"),
    },
    {
      title: "My Addresses",
      subtitle: "Manage saved addresses",
      icon: MapPin,
      onClick: () => setModal("addresses"),
    },
    {
      title: "My Reviews",
      subtitle: "Rate & review our services",
      icon: Star,
      onClick: () => setModal("reviews"),
    },
    {
      title: "Support",
      subtitle: "Get help & contact us",
      icon: Headphones,
      onClick: () => setModal("support"),
    },
    {
      title: "Notifications",
      subtitle: "Your alerts & updates",
      icon: Bell,
      onClick: () => {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        setModal("notifications");
      },
    },
    {
      title: isLoggedIn ? "Logout" : "Login / Register",
      subtitle: isLoggedIn ? "Sign out from your account" : "Sign in with OTP or password",
      icon: LogOut,
      onClick: () => {
        if (isLoggedIn) {
          setIsLoggedIn(false);
          showToast("Signed out");
          setModal("auth");
        } else {
          setModal("auth");
        }
      },
    },
  ];

  return (
    <div className="space-y-4 pb-6">
      <FloralBanner
        title="My Account"
        subtitle="Manage your profile and bookings"
      />

      <div className="px-3 md:px-6 space-y-4">
        {/* Profile Card */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3.5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-[3px] border-[#d49b27] bg-[#fcebef] text-[#800b25] shadow-sm">
              <User className="h-8 w-8" />
            </div>
            <div>
              <h2 className="font-serif-display text-xl font-extrabold text-[#800b25]">
                {isLoggedIn ? customer.name : "Guest User"}
              </h2>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-neutral-600">
                <Mail className="h-3.5 w-3.5 text-[#800b25]" />
                <span>{customer.email}</span>
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-neutral-600">
                <Phone className="h-3.5 w-3.5 text-[#800b25]" />
                <span>{customer.phone}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditName(customer.name);
              setEditEmail(customer.email);
              setEditPhone(customer.phone);
              setModal("editProfile");
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#ebd9c5] bg-[#fffaf3] px-3.5 py-1.5 text-xs font-bold text-[#800b25] hover:bg-[#fcebef] transition"
          >
            <Settings className="h-3.5 w-3.5" />
            <span>Edit Profile</span>
          </button>
        </div>

        {/* 2-Column Account Menu Grid */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          {menuCards.map((card) => {
            const Icon = card.icon;
            const inner = (
              <div className="flex h-full items-center justify-between gap-2 rounded-2xl border border-[#ebd9c5] bg-white p-3 shadow-sm transition hover:border-[#800b25] hover:shadow-md">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#fcebef] text-[#800b25]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-serif-display text-xs sm:text-sm font-extrabold text-[#3b131a] truncate">
                      {card.title}
                    </div>
                    <div className="text-[10px] sm:text-xs text-neutral-500 line-clamp-1">
                      {card.subtitle}
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#800b25]" />
              </div>
            );

            if (card.href) {
              return (
                <Link key={card.title} href={card.href}>
                  {inner}
                </Link>
              );
            }
            return (
              <button
                key={card.title}
                type="button"
                onClick={card.onClick}
                className="text-left"
              >
                {inner}
              </button>
            );
          })}
        </div>

        {/* Bottom Promo Banner */}
        <div className="relative overflow-hidden rounded-2xl maroon-gradient p-4 sm:p-5 text-white shadow-md flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-amber-300 border border-amber-300/30">
              <Gift className="h-8 w-8" />
            </div>
            <div>
              <h3 className="font-serif-display text-base sm:text-xl font-extrabold text-amber-200">
                Make Your Wedding Special
              </h3>
              <p className="text-xs text-amber-100/90">
                With Tirumala A1 Wedding Planner
              </p>
              <Link
                href="/shop?category=packages"
                className="mt-2.5 inline-flex items-center gap-1 rounded-full gold-gradient px-4 py-1.5 text-xs font-extrabold text-[#4a121b] shadow-sm"
              >
                Explore Packages →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#fffaf3] border border-[#ebd9c5] p-5 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#ebd9c5] pb-2.5">
              <h3 className="font-serif-display text-lg font-extrabold text-[#800b25]">
                {modal === "editProfile" && "Edit Profile"}
                {modal === "offers" && "Exclusive Wedding Offers"}
                {modal === "addresses" && "Saved Wedding Venues & Addresses"}
                {modal === "reviews" && "Your Reviews"}
                {modal === "support" && "24/7 Wedding Support"}
                {modal === "notifications" && "Notifications"}
                {modal === "auth" && "Customer Login & Registration"}
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="rounded-full p-1 hover:bg-[#fcebef]"
              >
                <X className="h-5 w-5 text-[#800b25]" />
              </button>
            </div>

            {modal === "editProfile" && (
              <form onSubmit={handleSaveProfile} className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-neutral-700">Full Name</label>
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#ebd9c5] bg-white px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-neutral-700">Email</label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#ebd9c5] bg-white px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-neutral-700">Mobile Number</label>
                  <input
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#ebd9c5] bg-white px-3 py-2 text-sm"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full maroon-gradient py-2.5 text-sm font-bold text-white"
                >
                  Save Changes
                </button>
              </form>
            )}

            {modal === "offers" && (
              <div className="space-y-2.5">
                {coupons.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-2xl border border-dashed border-[#800b25] bg-white p-3 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-extrabold text-[#800b25] text-sm">{c.code}</div>
                      <div className="text-xs text-neutral-600">{c.description}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(c.code);
                        showToast(`Copied coupon ${c.code}`);
                      }}
                      className="rounded-full bg-[#fcebef] px-3 py-1 text-xs font-bold text-[#800b25]"
                    >
                      Copy
                    </button>
                  </div>
                ))}
              </div>
            )}

            {modal === "addresses" && (
              <div className="space-y-2.5">
                {customer.addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="rounded-2xl border border-[#ebd9c5] bg-white p-3 text-xs space-y-0.5"
                  >
                    <div className="font-bold text-[#800b25]">{addr.label}</div>
                    <div className="font-semibold text-[#3b131a]">{addr.venueName}</div>
                    <div className="text-neutral-600">
                      {addr.addressLine}, {addr.city} - {addr.pincode}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {modal === "reviews" && (
              <div className="space-y-2 text-xs text-neutral-700">
                <div className="rounded-2xl border border-[#ebd9c5] bg-white p-3">
                  <div className="font-bold text-[#800b25]">Traditional Wedding Package</div>
                  <div className="text-amber-500 my-0.5">★★★★★ 5.0</div>
                  <p>Seamless mandap setup and authentic Telugu feast at Tirumala!</p>
                </div>
              </div>
            )}

            {modal === "support" && (
              <div className="space-y-3 text-xs">
                <p className="text-neutral-600">
                  Need help with bookings, custom packages, or muhurtham availability?
                </p>
                <a
                  href={`tel:${settings.phone}`}
                  className="flex items-center justify-center gap-2 rounded-full maroon-gradient py-2.5 font-bold text-white"
                >
                  <Phone className="h-4 w-4" />
                  Call {settings.phone}
                </a>
                <a
                  href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full bg-emerald-600 py-2.5 font-bold text-white"
                >
                  WhatsApp Wedding Concierge
                </a>
              </div>
            )}

            {modal === "notifications" && (
              <div className="space-y-2">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-2xl border border-[#ebd9c5] bg-white p-3 text-xs"
                  >
                    <div className="font-bold text-[#800b25]">{n.title}</div>
                    <div className="text-neutral-600 mt-0.5">{n.message}</div>
                  </div>
                ))}
              </div>
            )}

            {modal === "auth" && (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-neutral-700">
                    Mobile Number (OTP Login)
                  </label>
                  <input
                    value={authPhone}
                    onChange={(e) => setAuthPhone(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#ebd9c5] bg-white px-3 py-2 text-sm"
                  />
                </div>
                {otpSent && (
                  <div>
                    <label className="text-xs font-bold text-neutral-700">
                      Enter 4-Digit OTP (use 1234)
                    </label>
                    <input
                      value={authOtp}
                      onChange={(e) => setAuthOtp(e.target.value)}
                      placeholder="1234"
                      className="mt-1 w-full rounded-xl border border-[#ebd9c5] bg-white px-3 py-2 text-sm"
                    />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (!otpSent) {
                      setOtpSent(true);
                      showToast("OTP sent to your mobile (demo: 1234)");
                    } else {
                      setIsLoggedIn(true);
                      setModal(null);
                      setOtpSent(false);
                      showToast("Signed in successfully!");
                    }
                  }}
                  className="w-full rounded-full maroon-gradient py-2.5 text-sm font-bold text-white"
                >
                  {otpSent ? "Verify OTP & Login" : "Send Mobile OTP"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
