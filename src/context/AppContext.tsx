"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  BannerSlide,
  Booking,
  CalendarBlock,
  CatalogItem,
  Category,
  Coupon,
  CustomerProfile,
  CustomQuoteRequest,
  GalleryItem,
  NotificationItem,
  StaffMember,
  WebsiteSettings,
} from "@/lib/types";
import {
  INITIAL_BANNERS,
  INITIAL_BOOKINGS,
  INITIAL_CALENDAR_BLOCKS,
  INITIAL_CATEGORIES,
  INITIAL_COUPONS,
  INITIAL_CUSTOMER,
  INITIAL_GALLERY,
  INITIAL_ITEMS,
  INITIAL_NOTIFICATIONS,
  INITIAL_QUOTES,
  INITIAL_SETTINGS,
  INITIAL_STAFF,
} from "@/lib/seed";

export interface CartEntry {
  cartKey: string;
  item: CatalogItem;
  quantity: number;
  selectedColor?: string;
  selectedAddOns: { id: string; name: string; price: number }[];
}

interface AppContextValue {
  categories: Category[];
  items: CatalogItem[];
  bookings: Booking[];
  quotes: CustomQuoteRequest[];
  coupons: Coupon[];
  gallery: GalleryItem[];
  calendarBlocks: CalendarBlock[];
  customer: CustomerProfile;
  notifications: NotificationItem[];
  banners: BannerSlide[];
  settings: WebsiteSettings;
  staff: StaffMember[];
  cart: CartEntry[];
  wishlist: string[];
  isLoggedIn: boolean;
  appFrameMode: boolean;
  setAppFrameMode: (v: boolean) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  toast: string | null;
  showToast: (msg: string) => void;
  addToCart: (
    item: CatalogItem,
    addOns?: { id: string; name: string; price: number }[],
    selectedColor?: string
  ) => void;
  removeFromCart: (cartKey: string) => void;
  updateCartQty: (cartKey: string, delta: number) => void;
  clearCart: () => void;
  toggleWishlist: (itemId: string) => void;
  setIsLoggedIn: (v: boolean) => void;
  refreshStore: () => Promise<void>;
  setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  setQuotes: React.Dispatch<React.SetStateAction<CustomQuoteRequest[]>>;
  setItems: React.Dispatch<React.SetStateAction<CatalogItem[]>>;
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
  setCoupons: React.Dispatch<React.SetStateAction<Coupon[]>>;
  setCalendarBlocks: React.Dispatch<React.SetStateAction<CalendarBlock[]>>;
  setCustomer: React.Dispatch<React.SetStateAction<CustomerProfile>>;
  setNotifications: React.Dispatch<React.SetStateAction<NotificationItem[]>>;
  setBanners: React.Dispatch<React.SetStateAction<BannerSlide[]>>;
  setGallery: React.Dispatch<React.SetStateAction<GalleryItem[]>>;
  setSettings: React.Dispatch<React.SetStateAction<WebsiteSettings>>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [items, setItems] = useState<CatalogItem[]>(INITIAL_ITEMS);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [quotes, setQuotes] = useState<CustomQuoteRequest[]>(INITIAL_QUOTES);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [gallery, setGallery] = useState<GalleryItem[]>(INITIAL_GALLERY);
  const [calendarBlocks, setCalendarBlocks] = useState<CalendarBlock[]>(INITIAL_CALENDAR_BLOCKS);
  const [customer, setCustomer] = useState<CustomerProfile>(INITIAL_CUSTOMER);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [banners, setBanners] = useState<BannerSlide[]>(INITIAL_BANNERS);
  const [settings, setSettings] = useState<WebsiteSettings>(INITIAL_SETTINGS);
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF);

  const [cart, setCart] = useState<CartEntry[]>([
    {
      cartKey: "pkg-traditional__default",
      item: INITIAL_ITEMS[0],
      quantity: 1,
      selectedColor: INITIAL_ITEMS[0].colors[0],
      selectedAddOns: [],
    },
    {
      cartKey: "cat-telugu-feast__default",
      item: INITIAL_ITEMS[6],
      quantity: 1,
      selectedColor: INITIAL_ITEMS[6].colors[0],
      selectedAddOns: [],
    },
    {
      cartKey: "trn-bridal-car__default",
      item: INITIAL_ITEMS[7],
      quantity: 1,
      selectedColor: INITIAL_ITEMS[7].colors[0],
      selectedAddOns: [],
    },
  ]);

  const [wishlist, setWishlist] = useState<string[]>(["pkg-traditional", "pkg-premium"]);
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [appFrameMode, setAppFrameMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }, []);

  const refreshStore = useCallback(async () => {
    try {
      const res = await fetch("/api/store");
      if (!res.ok) return;
      const data = await res.json();
      if (data.categories) setCategories(data.categories);
      if (data.items) setItems(data.items);
      if (data.bookings) setBookings(data.bookings);
      if (data.quotes) setQuotes(data.quotes);
      if (data.coupons) setCoupons(data.coupons);
      if (data.gallery) setGallery(data.gallery);
      if (data.calendarBlocks) setCalendarBlocks(data.calendarBlocks);
      if (data.customer) setCustomer(data.customer);
      if (data.notifications) setNotifications(data.notifications);
      if (data.banners) setBanners(data.banners);
      if (data.settings) setSettings(data.settings);
      if (data.staff) setStaff(data.staff);
    } catch {
      // Keep seed fallback if offline
    }
  }, []);

  useEffect(() => {
    refreshStore();
    try {
      const savedCart = localStorage.getItem("tma_cart");
      if (savedCart) setCart(JSON.parse(savedCart));
      const savedWish = localStorage.getItem("tma_wishlist");
      if (savedWish) setWishlist(JSON.parse(savedWish));
    } catch {
      // ignore storage errors
    }
  }, [refreshStore]);

  useEffect(() => {
    try {
      localStorage.setItem("tma_cart", JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem("tma_wishlist", JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  const addToCart = useCallback(
    (
      item: CatalogItem,
      addOns: { id: string; name: string; price: number }[] = [],
      selectedColor?: string
    ) => {
      const addOnKey = addOns.map((a) => a.id).sort().join(",") || "default";
      const cartKey = `${item.id}__${addOnKey}`;
      setCart((prev) => {
        const existing = prev.find((c) => c.cartKey === cartKey);
        if (existing) {
          return prev.map((c) =>
            c.cartKey === cartKey ? { ...c, quantity: c.quantity + 1 } : c
          );
        }
        return [
          ...prev,
          {
            cartKey,
            item,
            quantity: 1,
            selectedColor: selectedColor || item.colors[0],
            selectedAddOns: addOns,
          },
        ];
      });
      showToast(`Added "${item.name}" to cart`);
    },
    [showToast]
  );

  const removeFromCart = useCallback((cartKey: string) => {
    setCart((prev) => prev.filter((c) => c.cartKey !== cartKey));
  }, []);

  const updateCartQty = useCallback((cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.cartKey === cartKey ? { ...c, quantity: Math.max(0, c.quantity + delta) } : c
        )
        .filter((c) => c.quantity > 0)
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (itemId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(itemId);
        showToast(exists ? "Removed from wishlist" : "Saved to wishlist");
        return exists ? prev.filter((id) => id !== itemId) : [...prev, itemId];
      });
    },
    [showToast]
  );

  return (
    <AppContext.Provider
      value={{
        categories,
        items,
        bookings,
        quotes,
        coupons,
        gallery,
        calendarBlocks,
        customer,
        notifications,
        banners,
        settings,
        staff,
        cart,
        wishlist,
        isLoggedIn,
        appFrameMode,
        setAppFrameMode,
        searchQuery,
        setSearchQuery,
        toast,
        showToast,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        toggleWishlist,
        setIsLoggedIn,
        refreshStore,
        setBookings,
        setQuotes,
        setItems,
        setCategories,
        setCoupons,
        setCalendarBlocks,
        setCustomer,
        setNotifications,
        setBanners,
        setGallery,
        setSettings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
