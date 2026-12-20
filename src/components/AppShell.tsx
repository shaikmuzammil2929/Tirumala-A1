"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardList,
  Grid2x2,
  Heart,
  Home,
  Menu,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Sparkles,
  User,
  X,
  Image as ImageIcon,
  Monitor,
} from "lucide-react";
import { useApp } from "@/context/AppContext";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    cart,
    wishlist,
    searchQuery,
    setSearchQuery,
    toast,
    settings,
    appFrameMode,
    setAppFrameMode,
    notifications,
  } = useApp();

  const [drawerOpen, setDrawerOpen] = useState(false);

  const isAdminRoute = pathname.startsWith("/admin");
  const cartCount = cart.reduce((acc, c) => acc + c.quantity, 0);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/shop${searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : ""}`);
  };

  if (isAdminRoute) {
    return (
      <div className="min-h-screen bg-[#fcf6ee]">
        {children}
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 rounded-xl maroon-gradient px-4 py-3 text-sm font-semibold text-white shadow-xl border border-amber-300/40">
            {toast}
          </div>
        )}
      </div>
    );
  }

  const navItems = [
    { href: "/", label: "Home", icon: Home, active: pathname === "/" },
    {
      href: "/categories",
      label: "Categories",
      icon: Grid2x2,
      active: pathname.startsWith("/categories"),
    },
    {
      href: "/shop",
      label: "Shop",
      icon: ShoppingBag,
      active: pathname.startsWith("/shop") || pathname.startsWith("/product"),
      isCenter: true,
    },
    {
      href: "/orders",
      label: "My Orders",
      icon: ClipboardList,
      active: pathname.startsWith("/orders"),
    },
    {
      href: "/account",
      label: "Account",
      icon: User,
      active: pathname.startsWith("/account"),
    },
  ];

  const shellContent = (
    <div
      className={`relative flex min-h-screen flex-col bg-[#fcf6ee] ${
        appFrameMode ? "mx-auto max-w-[430px] shadow-2xl border-x border-[#e4cfb6]" : "w-full"
      }`}
    >
      {/* Top App Header */}
      <header className="sticky top-0 z-40 border-b border-[#ebd9c5] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-3 py-2 md:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-[#800b25] hover:bg-[#fcebef] transition"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>

          {/* Center Brand Logo */}
          <Link href="/" className="flex items-center gap-2">
            <img
              src="/images/temple-logo.jpg"
              alt="Tirumala Temple Gopuram"
              className="h-10 w-10 rounded-lg object-contain"
            />
            <div className="text-center leading-tight">
              <div className="font-serif-display text-lg md:text-xl font-extrabold tracking-tight text-[#800b25]">
                Tirumala A1
              </div>
              <div className="text-[9px] font-extrabold tracking-[0.18em] text-[#3b131a]">
                WEDDING PLANNER
              </div>
              <div className="text-[8px] font-semibold tracking-[0.25em] text-[#b47b16]">
                — TIRUMALA —
              </div>
            </div>
          </Link>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setAppFrameMode(!appFrameMode)}
              title={appFrameMode ? "Switch to Full Responsive View" : "Switch to Mobile App Frame"}
              className="hidden md:flex items-center gap-1 rounded-full border border-[#ebd9c5] bg-[#fffaf3] px-2.5 py-1 text-[11px] font-semibold text-[#800b25] hover:bg-[#fcebef]"
            >
              {appFrameMode ? <Monitor className="h-3.5 w-3.5" /> : <Smartphone className="h-3.5 w-3.5" />}
              <span>{appFrameMode ? "Desktop" : "App View"}</span>
            </button>

            <Link
              href="/shop"
              aria-label="Search"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#800b25] hover:bg-[#fcebef]"
            >
              <Search className="h-5 w-5" />
            </Link>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#800b25] hover:bg-[#fcebef]"
            >
              <Heart className="h-5 w-5" />
              {wishlist.length > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#b91c1c] px-1 text-[10px] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link
              href="/cart"
              aria-label="Shopping Cart"
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#800b25] hover:bg-[#fcebef]"
            >
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#b91c1c] px-1 text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Search Bar */}
        {!pathname.startsWith("/product") && !pathname.startsWith("/book") && (
          <div className="mx-auto max-w-6xl px-3 pb-2.5 md:px-6">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-2 rounded-full border border-[#e6d2bc] bg-white px-3.5 py-1.5 shadow-inner"
            >
              <Search className="h-4 w-4 text-[#800b25] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search decorations, packages, services..."
                className="w-full bg-transparent text-xs sm:text-sm text-[#3b131a] placeholder:text-neutral-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-neutral-400 hover:text-[#800b25]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </form>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 pb-24">{children}</main>

      {/* Floating WhatsApp & Direct Call Support */}
      <div
        className={`fixed bottom-20 z-30 flex flex-col gap-2 ${
          appFrameMode ? "right-[calc(50%-200px)]" : "right-4"
        }`}
      >
        <a
          href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, "")}?text=Namaste%20Tirumala%20A1%20Wedding%20Planner,%20I%20would%20like%20to%20enquire%20about%20wedding%20packages.`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp Support"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg hover:scale-105 transition"
        >
          <MessageCircle className="h-5 w-5" />
        </a>
        <a
          href={`tel:${settings.phone}`}
          aria-label="Direct Call Support"
          className="flex h-10 w-10 items-center justify-center rounded-full maroon-gradient text-white shadow-lg border border-amber-300/60 hover:scale-105 transition"
        >
          <Phone className="h-4 w-4" />
        </a>
      </div>

      {/* Bottom Navigation Bar (App Model) */}
      <nav
        className={`fixed bottom-0 z-40 border-t border-[#ebd9c5] bg-white/95 backdrop-blur-md shadow-[0_-4px_20px_rgba(128,11,37,0.08)] ${
          appFrameMode ? "left-1/2 -translate-x-1/2 w-full max-w-[430px]" : "left-0 right-0"
        }`}
      >
        <div className="mx-auto flex max-w-2xl items-center justify-around px-2 py-1.5">
          {navItems.map((nav) => {
            const Icon = nav.icon;
            if (nav.isCenter) {
              return (
                <Link
                  key={nav.href}
                  href={nav.href}
                  className={`flex flex-col items-center justify-center rounded-full px-5 py-1.5 transition ${
                    nav.active
                      ? "maroon-gradient text-white ring-2 ring-amber-400 shadow-md -translate-y-1"
                      : "bg-[#800b25]/90 text-white ring-2 ring-amber-300/80 shadow-sm hover:bg-[#800b25]"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="mt-0.5 text-[10px] font-bold">{nav.label}</span>
                </Link>
              );
            }

            return (
              <Link
                key={nav.href}
                href={nav.href}
                className={`flex flex-col items-center justify-center rounded-2xl px-3 py-1.5 transition ${
                  nav.active
                    ? "maroon-gradient text-white shadow-sm"
                    : "text-[#6c2b35] hover:bg-[#fcebef]"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="mt-0.5 text-[10px] font-semibold">{nav.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Slide-out Navigation Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 flex-col bg-[#fffaf3] shadow-2xl border-r border-[#ebd9c5]">
            <div className="maroon-gradient flex items-center justify-between p-4 text-white">
              <div className="flex items-center gap-2.5">
                <img
                  src="/images/temple-logo.jpg"
                  alt="Logo"
                  className="h-10 w-10 rounded-lg bg-white p-0.5 object-contain"
                />
                <div>
                  <div className="font-serif-display text-base font-bold">Tirumala A1</div>
                  <div className="text-[10px] text-amber-200 tracking-wider">WEDDING PLANNER</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-full p-1 hover:bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {[
                { href: "/", label: "Home", icon: Home },
                { href: "/shop", label: "Shop All Services", icon: ShoppingBag },
                { href: "/categories", label: "Shop by Category", icon: Grid2x2 },
                { href: "/custom-package", label: "Custom Wedding Package", icon: Sparkles },
                { href: "/gallery", label: "Wedding Gallery", icon: ImageIcon },
                { href: "/orders", label: "My Orders & Bookings", icon: ClipboardList },
                { href: "/wishlist", label: `Wishlist (${wishlist.length})`, icon: Heart },
                { href: "/cart", label: `Shopping Cart (${cartCount})`, icon: ShoppingCart },
                {
                  href: "/account",
                  label: `My Account${unreadCount ? ` (${unreadCount} alerts)` : ""}`,
                  icon: User,
                },
                { href: "/admin", label: "Admin Control Panel", icon: ShieldCheck },
              ].map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#3b131a] hover:bg-[#fcebef] hover:text-[#800b25] transition"
                  >
                    <Icon className="h-4 w-4 text-[#800b25]" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="border-t border-[#ebd9c5] p-3 text-xs text-neutral-600 space-y-1">
              <div className="font-bold text-[#800b25]">24/7 Wedding Helpline</div>
              <div>{settings.phone}</div>
              <div className="text-[11px] text-neutral-500">{settings.officeAddress}</div>
            </div>
          </aside>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 left-1/2 z-50 -translate-x-1/2 rounded-full maroon-gradient px-5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xl border border-amber-300/60">
          {toast}
        </div>
      )}
    </div>
  );

  return (
    <div className={appFrameMode ? "min-h-screen bg-[#f3e7d8] py-0 md:py-4" : ""}>
      {shellContent}
    </div>
  );
}
