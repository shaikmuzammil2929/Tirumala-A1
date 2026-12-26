"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Calendar,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Copy,
  Crown,
  Download,
  Edit3,
  Eye,
  Film,
  Flower2,
  Home,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogIn,
  Menu,
  MessageCircle,
  Phone,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  Upload,
  User,
  Users,
  X,
  Zap,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  BannerSlide,
  Booking,
  BookingStatus,
  CatalogItem,
  Category,
  CategorySlug,
  MediaAsset,
} from "@/lib/types";
import { CategoryIcon } from "@/components/CategoryIcon";

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

type AdminModule =
  | "dashboard"
  | "categories"
  | "decorations"
  | "mandap-designs"
  | "photography"
  | "packages"
  | "bookings"
  | "customers"
  | "banners";

const BOOKING_STATUSES: BookingStatus[] = [
  "New Booking Request",
  "Under Review",
  "Customer Contacted",
  "Booking Confirmed",
  "Work in Progress",
  "Booking Completed",
  "Cancelled",
];

const PACKAGE_SERVICE_OPTIONS = [
  "Decorations",
  "Mandap Designs",
  "Photography",
  "Catering",
  "Transport",
  "Accommodation",
  "Pooja Items",
  "Other Services",
];

export default function AdminPanelPage() {
  const {
    categories,
    setCategories,
    items,
    setItems,
    bookings,
    setBookings,
    customersList,
    setCustomersList,
    loginLogs,
    banners,
    setBanners,
    settings,
    setSettings,
    notifications,
    showToast,
  } = useApp();

  const [activeModule, setActiveModule] = useState<AdminModule>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [periodFilter, setPeriodFilter] = useState("This Month");

  // Search & sub-filters
  const [catSearch, setCatSearch] = useState("");
  const [itemSearch, setItemSearch] = useState("");
  const [subFilter, setSubFilter] = useState("All");
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("All");
  const [customerViewMode, setCustomerViewMode] = useState<"all" | "login" | "customers">("all");
  const [customerSearch, setCustomerSearch] = useState("");

  // Modals
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CatalogItem | null>(null);
  const [itemForm, setItemForm] = useState({
    name: "",
    code: "",
    categorySlug: "decorations" as CategorySlug,
    subcategory: "Stage Decor",
    packageTier: "Basic" as "Basic" | "Premium" | "Royal" | "Custom",
    description: "",
    coverImage: "/images/hero-slide-2.png",
    bannerImage: "/images/decorations-banner-bg.png",
    galleryImages: [] as string[],
    galleryVideos: [] as MediaAsset[],
    videoThumb: "/images/hero-slide-2.png",
    videoUrlInput: "",
    videoDurationInput: "0:45",
    includedServiceKeys: ["Decorations", "Mandap Designs", "Catering"] as string[],
    bookingEnabled: true,
    featured: false,
    active: true,
  });

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catForm, setCatForm] = useState({
    name: "",
    description: "",
    image: "/images/hero-slide-2.png",
    bannerImage: "/images/decorations-banner-bg.png",
    galleryMedia: [] as MediaAsset[],
    subcategories: "",
    active: true,
  });

  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  // Banner Add form
  const [bannerTitle, setBannerTitle] = useState("");
  const [bannerLink, setBannerLink] = useState("");
  const [bannerImg, setBannerImg] = useState("/images/hero-slide-2.png");
  const [bannerShow, setBannerShow] = useState(true);

  const navModules: { id: AdminModule; label: string; icon: React.ComponentType<{ className?: string }>; hasArrow?: boolean }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "categories", label: "Categories", icon: Layers },
    { id: "decorations", label: "Decorations", icon: Flower2, hasArrow: true },
    { id: "mandap-designs", label: "Mandap Designs", icon: Crown, hasArrow: true },
    { id: "photography", label: "Photography", icon: Camera, hasArrow: true },
    { id: "packages", label: "Packages", icon: Layers, hasArrow: true },
    { id: "bookings", label: "Booking Management", icon: ClipboardList, hasArrow: true },
    { id: "customers", label: "Customers", icon: Users, hasArrow: true },
    { id: "banners", label: "Banners & Home Page", icon: ImageIcon },
  ];

  const switchModule = (mod: AdminModule) => {
    setActiveModule(mod);
    setSubFilter("All");
    setItemSearch("");
    setSidebarOpen(false);
  };

  // KPIs
  const totalCustomers = 1243 + customersList.length;
  const totalBookings = 382 + bookings.length;
  const newRequests = bookings.filter((b) => b.status === "New Booking Request").length + 41;
  const confirmedCount = bookings.filter((b) => b.status === "Booking Confirmed").length + 274;
  const pendingCount = bookings.filter((b) => b.status === "Under Review" || b.status === "Customer Contacted").length + 67;
  const cancelledCount = bookings.filter((b) => b.status === "Cancelled").length + 18;
  const completedCount = bookings.filter((b) => b.status === "Booking Completed").length + 248;

  // Open Create/Edit Item Modal
  const openCreateItem = (categorySlug: CategorySlug) => {
    setEditingItem(null);
    const prefix =
      categorySlug === "decorations"
        ? "DEC"
        : categorySlug === "mandap-designs"
        ? "MAN"
        : categorySlug === "photography"
        ? "PHO"
        : "PKG";
    const defaultBanner =
      categorySlug === "decorations"
        ? "/images/decorations-banner-bg.png"
        : categorySlug === "mandap-designs"
        ? "/images/mandap-banner-bg.png"
        : categorySlug === "photography"
        ? "/images/photography-banner-bg.png"
        : "/images/hero-slide-3.png";
    setItemForm({
      name: "",
      code: `${prefix}-00${items.filter((i) => i.categorySlug === categorySlug).length + 1}`,
      categorySlug,
      subcategory:
        categorySlug === "decorations"
          ? "Stage Decor"
          : categorySlug === "mandap-designs"
          ? "Traditional"
          : categorySlug === "photography"
          ? "Wedding"
          : "Basic",
      packageTier: "Basic",
      description: "",
      coverImage: "/images/hero-slide-2.png",
      bannerImage: defaultBanner,
      galleryImages: ["/images/hero-slide-2.png"],
      galleryVideos: [],
      videoThumb: "/images/hero-slide-2.png",
      videoUrlInput: "",
      videoDurationInput: "0:45",
      includedServiceKeys: ["Decorations", "Mandap Designs", "Catering"],
      bookingEnabled: true,
      featured: false,
      active: true,
    });
    setItemModalOpen(true);
  };

  const openEditItem = (it: CatalogItem) => {
    setEditingItem(it);
    const existingPhotos =
      it.media?.filter((m) => m.type === "photo").map((m) => m.url) || it.images || [];
    const existingVideos = it.media?.filter((m) => m.type === "video") || [];
    setItemForm({
      name: it.name,
      code: it.code,
      categorySlug: it.categorySlug,
      subcategory: it.subcategory || "Stage Decor",
      packageTier: it.packageTier || "Basic",
      description: it.description,
      coverImage: it.images[0] || "/images/hero-slide-2.png",
      bannerImage: it.bannerImage || it.images[0] || "/images/hero-slide-2.png",
      galleryImages: existingPhotos,
      galleryVideos: existingVideos,
      videoThumb: it.images[0] || "/images/hero-slide-2.png",
      videoUrlInput: "",
      videoDurationInput: "0:45",
      includedServiceKeys: it.includedServiceKeys || ["Decorations", "Mandap Designs"],
      bookingEnabled: it.bookingEnabled,
      featured: it.featured,
      active: it.active,
    });
    setItemModalOpen(true);
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const includesMapped = itemForm.includedServiceKeys.map((k) => ({
      icon:
        k === "Decorations"
          ? "Flower2"
          : k === "Mandap Designs"
          ? "Columns3"
          : k === "Photography"
          ? "Camera"
          : k === "Catering"
          ? "UtensilsCrossed"
          : k === "Transport"
          ? "Car"
          : k === "Accommodation"
          ? "BedDouble"
          : k === "Pooja Items"
          ? "Flame"
          : "Sparkles",
      label: k,
    }));

    const combinedImages = Array.from(
      new Set([itemForm.coverImage, ...itemForm.galleryImages].filter(Boolean))
    );
    const photoAssets: MediaAsset[] = combinedImages.map((url, idx) => ({
      id: `ph-${Date.now()}-${idx}`,
      type: "photo",
      url,
      title: `${itemForm.name} Photo ${idx + 1}`,
    }));
    const combinedMedia: MediaAsset[] = [...photoAssets, ...itemForm.galleryVideos];

    if (editingItem) {
      const updatedPayload = {
        ...editingItem,
        name: itemForm.name,
        code: itemForm.code,
        categorySlug: itemForm.categorySlug,
        subcategory: itemForm.subcategory,
        packageTier: itemForm.categorySlug === "packages" ? itemForm.packageTier : undefined,
        description: itemForm.description,
        images: combinedImages,
        bannerImage: itemForm.bannerImage,
        media: combinedMedia,
        includes: itemForm.categorySlug === "packages" ? includesMapped : editingItem.includes,
        includedServiceKeys: itemForm.includedServiceKeys,
        bookingEnabled: itemForm.bookingEnabled,
        featured: itemForm.featured,
        active: itemForm.active,
      };
      const res = await fetch("/api/catalog", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedPayload),
      });
      const data = await res.json();
      if (data.items) setItems(data.items);
      showToast(`Updated "${itemForm.name}"`);
    } else {
      const res = await fetch("/api/catalog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...itemForm,
          type:
            itemForm.categorySlug === "packages"
              ? "package"
              : itemForm.categorySlug === "mandap-designs"
              ? "mandap"
              : itemForm.categorySlug === "photography"
              ? "photography"
              : "decoration",
          images: combinedImages,
          bannerImage: itemForm.bannerImage,
          media: combinedMedia,
          includes: includesMapped,
        }),
      });
      const data = await res.json();
      if (data.items) setItems(data.items);
      showToast(`Created "${itemForm.name}"`);
    }
    setItemModalOpen(false);
  };

  const handleToggleItemActive = async (it: CatalogItem) => {
    const res = await fetch("/api/catalog", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: it.id, active: !it.active }),
    });
    const data = await res.json();
    if (data.items) setItems(data.items);
    showToast(`${it.name} is now ${!it.active ? "Active" : "Inactive"}`);
  };

  const handleDuplicateItem = async (it: CatalogItem) => {
    const res = await fetch("/api/catalog", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...it,
        name: `${it.name} (Copy)`,
        code: `${it.code}-COPY`,
      }),
    });
    const data = await res.json();
    if (data.items) setItems(data.items);
    showToast(`Duplicated "${it.name}"`);
  };

  const handleDeleteItem = async (id: string) => {
    const res = await fetch(`/api/catalog?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (data.items) setItems(data.items);
    showToast("Item deleted");
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const extraPhotos = catForm.galleryMedia.filter((m) => m.type === "photo").length;
    const extraVideos = catForm.galleryMedia.filter((m) => m.type === "video").length;
    let nextCats: Category[];
    if (editingCat) {
      nextCats = categories.map((c) =>
        c.id === editingCat.id
          ? {
              ...c,
              name: catForm.name,
              shortName: catForm.name,
              description: catForm.description,
              image: catForm.image,
              bannerImage: catForm.bannerImage,
              galleryMedia: catForm.galleryMedia,
              photoCount: extraPhotos > 0 ? extraPhotos : c.photoCount,
              videoCount: extraVideos > 0 ? extraVideos : c.videoCount,
              subcategories: catForm.subcategories
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
              active: catForm.active,
            }
          : c
      );
    } else {
      const slug = catForm.name.toLowerCase().replace(/\s+/g, "-") as CategorySlug;
      nextCats = [
        ...categories,
        {
          id: `cat-${Date.now()}`,
          slug,
          name: catForm.name,
          shortName: catForm.name,
          description: catForm.description,
          features: catForm.description,
          image: catForm.image,
          bannerImage: catForm.bannerImage,
          galleryMedia: catForm.galleryMedia,
          iconName: "Layers",
          subcategories: catForm.subcategories
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          photoCount: extraPhotos,
          videoCount: extraVideos,
          active: catForm.active,
          displayOrder: categories.length + 1,
        },
      ];
    }
    setCategories(nextCats);
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "categories", data: nextCats }),
    });
    setCatModalOpen(false);
    showToast("Category saved");
  };

  const updateBookingStatus = async (id: string, status: BookingStatus) => {
    const res = await fetch("/api/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const data = await res.json();
    if (data.bookings) setBookings(data.bookings);
    if (selectedBooking?.id === id) {
      setSelectedBooking({ ...selectedBooking, status });
    }
    showToast(`Booking ${id} → ${status}`);
  };

  const exportBookingsCsv = () => {
    const header = "BookingID,Customer,Phone,EventDate,Venue,Guests,Category,Status\n";
    const rows = bookings
      .map(
        (b) =>
          `"${b.id}","${b.customerName}","${b.customerPhone}","${b.eventDate}","${b.venueAddress}",${b.guestCount},"${b.items[0]?.name || ""}","${b.status}"`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tirumala-bookings-report.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported booking report (CSV/Excel)");
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    const newBanner: BannerSlide = {
      id: `ban-${Date.now()}`,
      title: bannerTitle || "New Wedding Banner",
      subtitle: "Tirumala A1 Wedding Planner",
      ctaText: "Explore →",
      ctaLink: bannerLink || "/packages",
      image: bannerImg || "/images/hero-slide-2.png",
      displayOrder: banners.length + 1,
      active: bannerShow,
    };
    const next = [...banners, newBanner];
    setBanners(next);
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "banners", data: next }),
    });
    setBannerTitle("");
    setBannerLink("");
    showToast("Banner added & published");
  };

  const moveBanner = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= banners.length) return;
    const copy = [...banners];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    const reordered = copy.map((b, i) => ({ ...b, displayOrder: i + 1 }));
    setBanners(reordered);
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "banners", data: reordered }),
    });
  };

  const deleteBanner = async (id: string) => {
    const next = banners.filter((b) => b.id !== id);
    setBanners(next);
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "banners", data: next }),
    });
    showToast("Banner deleted");
  };

  // Filtered catalog items for Decorations, Mandap Designs, Photography, Packages
  const currentCatalogItems = useMemo(() => {
    const slug: CategorySlug =
      activeModule === "decorations"
        ? "decorations"
        : activeModule === "mandap-designs"
        ? "mandap-designs"
        : activeModule === "photography"
        ? "photography"
        : "packages";

    return items.filter((it) => {
      if (it.categorySlug !== slug) return false;
      if (
        itemSearch &&
        !it.name.toLowerCase().includes(itemSearch.toLowerCase()) &&
        !it.code.toLowerCase().includes(itemSearch.toLowerCase())
      ) {
        return false;
      }
      if (subFilter !== "All") {
        const sub = (it.subcategory || it.packageTier || "").toLowerCase();
        if (!sub.includes(subFilter.toLowerCase())) return false;
      }
      return true;
    });
  }, [items, activeModule, itemSearch, subFilter]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (
        bookingSearch &&
        !b.id.toLowerCase().includes(bookingSearch.toLowerCase()) &&
        !b.customerName.toLowerCase().includes(bookingSearch.toLowerCase()) &&
        !b.customerPhone.includes(bookingSearch)
      ) {
        return false;
      }
      if (bookingStatusFilter !== "All") {
        if (bookingStatusFilter === "New" && b.status !== "New Booking Request") return false;
        if (bookingStatusFilter === "Confirmed" && b.status !== "Booking Confirmed") return false;
        if (
          bookingStatusFilter === "Pending" &&
          b.status !== "Under Review" &&
          b.status !== "Customer Contacted"
        )
          return false;
        if (bookingStatusFilter === "Completed" && b.status !== "Booking Completed") return false;
        if (bookingStatusFilter === "Cancelled" && b.status !== "Cancelled") return false;
      }
      return true;
    });
  }, [bookings, bookingSearch, bookingStatusFilter]);

  const renderItemManager = (
    moduleTitle: string,
    moduleSubtitle: string,
    addBtnLabel: string,
    categorySlug: CategorySlug,
    subTabs: { key: string; label: string; icon: string }[],
    iconName: string
  ) => (
    <div className="space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fcebef] text-[#800b25]">
            <CategoryIcon name={iconName} className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-serif-display text-lg sm:text-xl font-extrabold text-[#800b25]">
              {moduleTitle}
            </h2>
            <p className="text-[11px] text-neutral-600">{moduleSubtitle}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => openCreateItem(categorySlug)}
          className="inline-flex items-center gap-1 rounded-full maroon-gradient px-3.5 py-2 text-xs font-bold text-white shadow-sm border border-amber-300/60"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>{addBtnLabel}</span>
        </button>
      </div>

      {/* Direct Upload Bar for Section (Front, Banner, Photos, Videos) */}
      <div className="rounded-2xl border border-dashed border-[#d9b89c] bg-white p-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#800b25]">
            <Upload className="h-4 w-4 shrink-0" />
            <span>Upload New {moduleTitle} Media (Front, Banner, Photos &amp; Videos)</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => openCreateItem(categorySlug)}
              className="inline-flex items-center gap-1 rounded-full maroon-gradient px-3 py-1 text-[11px] font-bold text-white"
            >
              <Plus className="h-3 w-3" /> Upload New
            </button>
            <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#800b25] bg-[#fcebef] px-3 py-1 text-[11px] font-bold text-[#800b25]">
              <ImageIcon className="h-3 w-3" /> Quick Photos
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={async (e) => {
                  const files = Array.from(e.target.files || []);
                  if (!files.length) return;
                  const urls = await Promise.all(files.map(readFileAsDataUrl));
                  openCreateItem(categorySlug);
                  setItemForm((prev) => ({
                    ...prev,
                    coverImage: urls[0],
                    galleryImages: urls,
                  }));
                  showToast(`Selected ${urls.length} photo(s) — fill name & save`);
                }}
              />
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#800b25] bg-[#fffaf3] px-3 py-1 text-[11px] font-bold text-[#800b25]">
              <Film className="h-3 w-3" /> Quick Videos
              <input
                type="file"
                accept="video/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  if (!files.length) return;
                  const vids: MediaAsset[] = files.map((f, idx) => ({
                    id: `qvid-${Date.now()}-${idx}`,
                    type: "video",
                    url: URL.createObjectURL(f),
                    thumbnail: "/images/hero-slide-2.png",
                    duration: "0:45",
                    title: f.name,
                  }));
                  openCreateItem(categorySlug);
                  setItemForm((prev) => ({
                    ...prev,
                    galleryVideos: vids,
                  }));
                  showToast(`Selected ${vids.length} video(s) — fill name & save`);
                }}
              />
            </label>
          </div>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {subTabs.map((t) => {
          const active = subFilter === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setSubFilter(t.key)}
              className={`flex shrink-0 flex-col items-center justify-center rounded-2xl border px-3 py-2 min-w-[68px] transition ${
                active
                  ? "maroon-gradient text-white border-[#800b25] shadow-sm"
                  : "bg-white text-[#800b25] border-[#ebd9c5]"
              }`}
            >
              <CategoryIcon name={t.icon} className="h-4 w-4" />
              <span className="mt-1 text-[10px] font-bold whitespace-nowrap">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-full border border-[#ebd9c5] bg-white px-3.5 py-2">
          <Search className="h-4 w-4 text-[#800b25]" />
          <input
            value={itemSearch}
            onChange={(e) => setItemSearch(e.target.value)}
            placeholder={`Search ${moduleTitle.toLowerCase()}...`}
            className="w-full bg-transparent text-xs focus:outline-none"
          />
        </div>
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#ebd9c5] bg-white text-[#800b25]"
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>
      </div>

      {/* Item Cards */}
      <div className="space-y-3">
        {currentCatalogItems.map((it) => (
          <div
            key={it.id}
            className="rounded-2xl border border-[#ebd9c5] bg-white p-3 shadow-sm space-y-2.5"
          >
            <div className="flex gap-3">
              <div className="relative h-24 w-28 sm:w-32 shrink-0 overflow-hidden rounded-xl bg-[#f8efe3]">
                {it.badge && (
                  <span className="absolute left-1.5 top-1.5 z-10 rounded-full bg-amber-400 px-2 py-0.5 text-[9px] font-extrabold text-[#3b131a]">
                    ★ {it.badge}
                  </span>
                )}
                <img
                  src={it.images[0]}
                  alt={it.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute bottom-1 left-1 flex gap-1">
                  <span className="rounded bg-black/70 px-1.5 py-0.5 text-[9px] font-bold text-white">
                    🖼 {it.media?.filter((m) => m.type === "photo").length || it.images.length}
                  </span>
                  <span className="rounded bg-black/70 px-1.5 py-0.5 text-[9px] font-bold text-white">
                    ▶ {it.media?.filter((m) => m.type === "video").length || 1}
                  </span>
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-serif-display text-sm sm:text-base font-extrabold text-[#800b25] truncate">
                      {it.name}
                    </h3>
                    <div className="text-[11px] font-bold text-neutral-500">{it.code}</div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditItem(it)}
                      className="inline-flex items-center gap-1 rounded-full maroon-gradient px-2.5 py-1 text-[10px] font-bold text-white shadow-xs"
                    >
                      <Upload className="h-3 w-3" /> Upload New
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleItemActive(it)}
                      className="flex items-center gap-1 shrink-0"
                    >
                      <span
                        className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition ${
                          it.active ? "bg-emerald-500 justify-end" : "bg-neutral-300 justify-start"
                        }`}
                      >
                        <span className="h-4 w-4 rounded-full bg-white shadow" />
                      </span>
                    </button>
                  </div>
                </div>

                <p className="mt-1 text-xs text-neutral-600 line-clamp-2">{it.description}</p>

                {it.categorySlug === "packages" && it.includes.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {it.includes.slice(0, 5).map((inc, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 rounded-full bg-[#fffaf3] border border-[#ebd9c5] px-2 py-0.5 text-[10px] font-semibold text-[#800b25]"
                      >
                        <CategoryIcon name={inc.icon} className="h-3 w-3" />
                        {inc.label}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1.5 border-t border-[#f4e7d8] pt-2">
              <button
                type="button"
                onClick={() => openEditItem(it)}
                className="flex items-center justify-center gap-1 rounded-full border border-[#ebd9c5] bg-[#fffaf3] py-1.5 text-[11px] font-bold text-[#3b131a] hover:bg-[#fcebef]"
              >
                <Edit3 className="h-3 w-3" /> Edit
              </button>
              <button
                type="button"
                onClick={() => openEditItem(it)}
                className="flex items-center justify-center gap-1 rounded-full border border-[#ebd9c5] bg-[#fffaf3] py-1.5 text-[11px] font-bold text-[#3b131a] hover:bg-[#fcebef]"
              >
                <ImageIcon className="h-3 w-3" /> Gallery
              </button>
              <button
                type="button"
                onClick={() => handleDuplicateItem(it)}
                className="flex items-center justify-center gap-1 rounded-full border border-[#ebd9c5] bg-[#fffaf3] py-1.5 text-[11px] font-bold text-[#3b131a] hover:bg-[#fcebef]"
              >
                <Copy className="h-3 w-3" /> Duplicate
              </button>
              <button
                type="button"
                onClick={() => handleDeleteItem(it.id)}
                className="flex items-center justify-center gap-1 rounded-full border border-red-200 bg-red-50 py-1.5 text-[11px] font-bold text-red-700 hover:bg-red-100"
              >
                <Trash2 className="h-3 w-3" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#fcf6ee] pb-24 lg:pb-8 overflow-x-hidden">
      {/* Top Maroon Admin Header (matching image copy 21.png) */}
      <header className="sticky top-0 z-40 maroon-gradient text-white shadow-md px-3 py-2.5 md:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open admin menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex flex-col items-center mx-auto lg:mx-0 lg:flex-row lg:gap-3">
            <div className="flex items-center gap-2">
              <img
                src="/images/temple-logo.jpg"
                alt="Tirumala A1"
                className="h-9 w-9 rounded-lg bg-white p-0.5 object-contain"
              />
              <div className="leading-tight">
                <div className="font-serif-display text-lg font-extrabold text-amber-200">
                  Tirumala A1
                </div>
                <div className="text-[9px] tracking-[0.18em] text-amber-100/90 font-bold">
                  WEDDING PLANNER · TIRUMALA
                </div>
              </div>
            </div>
            <span className="mt-1 lg:mt-0 rounded-full gold-gradient px-3 py-0.5 text-[10px] font-extrabold text-[#3b131a] shadow-sm">
              Admin Panel
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => switchModule("bookings")}
              className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <Bell className="h-5 w-5" />
              {notifications.length > 0 && (
                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
              )}
            </button>
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-amber-300/60 bg-white/10">
              <User className="h-5 w-5" />
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl">
        {/* Desktop Persistent Maroon Sidebar (matching image copy 20.png) */}
        <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between maroon-gradient text-white min-h-[calc(100vh-64px)] p-3">
          <div className="space-y-1">
            {navModules.map((m) => {
              const Icon = m.icon;
              const active = activeModule === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => switchModule(m.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
                    active
                      ? "bg-[#f8d86b] text-[#3b131a] shadow-sm"
                      : "text-amber-50 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    <span>{m.label}</span>
                  </div>
                  {m.hasArrow && <ChevronRight className="h-4 w-4 opacity-70" />}
                </button>
              );
            })}
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-amber-300/30">
            <img
              src="/images/hero-slide-2.png"
              alt="Mandap"
              className="h-28 w-full object-cover opacity-90"
            />
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 px-3 py-3 sm:p-5 max-w-6xl mx-auto w-full">
          {/* 1. DASHBOARD */}
          {activeModule === "dashboard" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <LayoutDashboard className="h-5 w-5 text-[#800b25]" />
                  <div>
                    <h2 className="font-serif-display text-lg font-extrabold text-[#800b25]">
                      Dashboard
                    </h2>
                    <p className="text-[11px] text-neutral-600">
                      Welcome to Tirumala A1 Wedding Planner
                    </p>
                  </div>
                </div>

                <select
                  value={periodFilter}
                  onChange={(e) => setPeriodFilter(e.target.value)}
                  className="rounded-xl border border-[#ebd9c5] bg-white px-3 py-1.5 text-xs font-bold text-[#3b131a]"
                >
                  <option>Today</option>
                  <option>This Week</option>
                  <option>This Month</option>
                  <option>This Year</option>
                </select>
              </div>

              {/* Top 3 Pastel KPI Cards */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-2xl bg-[#fde7ec] p-3 text-center border border-[#f5cfd8]">
                  <Users className="mx-auto h-5 w-5 text-[#800b25]" />
                  <div className="mt-1 text-[10px] font-bold text-neutral-700">Total Customers</div>
                  <div className="text-xl sm:text-2xl font-extrabold text-[#3b131a]">
                    {totalCustomers.toLocaleString("en-IN")}
                  </div>
                  <div className="text-[10px] font-bold text-emerald-700">▲ +12%</div>
                </div>
                <div className="rounded-2xl bg-[#ebe6fa] p-3 text-center border border-[#d7cdf5]">
                  <Calendar className="mx-auto h-5 w-5 text-[#5b21b6]" />
                  <div className="mt-1 text-[10px] font-bold text-neutral-700">Total Bookings</div>
                  <div className="text-xl sm:text-2xl font-extrabold text-[#3b131a]">
                    {totalBookings}
                  </div>
                  <div className="text-[10px] font-bold text-emerald-700">▲ +18%</div>
                </div>
                <div className="rounded-2xl bg-[#fef3dd] p-3 text-center border border-[#f7dfb3]">
                  <ClipboardList className="mx-auto h-5 w-5 text-[#b45309]" />
                  <div className="mt-1 text-[10px] font-bold text-neutral-700">New Requests</div>
                  <div className="text-xl sm:text-2xl font-extrabold text-[#3b131a]">
                    {newRequests}
                  </div>
                </div>
              </div>

              {/* 4 Status Cards */}
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: "Confirmed", val: confirmedCount, bg: "bg-[#e3f7eb]", txt: "text-emerald-700" },
                  { label: "Pending", val: pendingCount, bg: "bg-[#fef6dc]", txt: "text-amber-700" },
                  { label: "Cancelled", val: cancelledCount, bg: "bg-[#fde8ea]", txt: "text-red-700" },
                  { label: "Completed", val: completedCount, bg: "bg-[#e3f1fc]", txt: "text-sky-700" },
                ].map((st) => (
                  <div
                    key={st.label}
                    className={`rounded-2xl ${st.bg} p-2.5 text-center border border-black/5`}
                  >
                    <div className={`text-[10px] font-bold ${st.txt}`}>{st.label}</div>
                    <div className="mt-0.5 text-lg font-extrabold text-[#3b131a]">{st.val}</div>
                  </div>
                ))}
              </div>

              {/* Bookings Overview Bar Chart */}
              <div className="rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-serif-display text-sm font-extrabold text-[#800b25]">
                    Bookings Overview
                  </h3>
                  <span className="rounded-lg border border-[#ebd9c5] px-2 py-1 text-[10px] font-bold text-neutral-600">
                    Last 6 Months
                  </span>
                </div>
                <div className="grid grid-cols-6 items-end gap-2 h-32 pt-4">
                  {[
                    { m: "Jul", v: 38, h: "40%" },
                    { m: "Aug", v: 52, h: "55%" },
                    { m: "Sep", v: 64, h: "68%" },
                    { m: "Oct", v: 71, h: "75%" },
                    { m: "Nov", v: 86, h: "90%" },
                    { m: "Dec", v: 95, h: "100%" },
                  ].map((bar) => (
                    <div key={bar.m} className="flex flex-col items-center h-full justify-end">
                      <span className="text-[10px] font-bold text-[#3b131a] mb-1">{bar.v}</span>
                      <div
                        style={{ height: bar.h }}
                        className="w-full max-w-[34px] rounded-t-md maroon-gradient"
                      />
                      <span className="mt-1 text-[10px] font-bold text-neutral-600">{bar.m}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="rounded-2xl border border-[#ebd9c5] bg-white p-3.5 shadow-sm">
                <div className="mb-2.5 flex items-center gap-1.5 text-sm font-extrabold text-[#800b25]">
                  <Zap className="h-4 w-4 text-amber-500" />
                  <span>Quick Actions</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: "Add\nCategory", onClick: () => { setEditingCat(null); setCatForm({ name: "", description: "", image: "/images/hero-slide-2.png", bannerImage: "/images/decorations-banner-bg.png", galleryMedia: [], subcategories: "", active: true }); setCatModalOpen(true); }, icon: Plus },
                    { label: "Add\nDecoration", onClick: () => openCreateItem("decorations"), icon: Flower2 },
                    { label: "Add\nMandap", onClick: () => openCreateItem("mandap-designs"), icon: Crown },
                    { label: "Add\nPackage", onClick: () => openCreateItem("packages"), icon: Layers },
                  ].map((qa) => {
                    const Icon = qa.icon;
                    return (
                      <button
                        key={qa.label}
                        type="button"
                        onClick={qa.onClick}
                        className="flex flex-col items-center justify-center rounded-2xl border border-[#f2e2cf] bg-[#fff5f7] p-2.5 text-center hover:border-[#800b25] transition"
                      >
                        <Icon className="h-5 w-5 text-[#800b25]" />
                        <span className="mt-1 whitespace-pre-line text-[10px] font-bold text-[#3b131a] leading-tight">
                          {qa.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Recent Bookings */}
              <div className="rounded-2xl border border-[#ebd9c5] bg-white p-3.5 shadow-sm">
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="font-serif-display text-sm font-extrabold text-[#800b25]">
                    Recent Bookings
                  </h3>
                  <button
                    type="button"
                    onClick={() => switchModule("bookings")}
                    className="text-xs font-bold text-[#800b25] hover:underline"
                  >
                    View All →
                  </button>
                </div>
                <div className="space-y-2">
                  {bookings.slice(0, 4).map((b) => (
                    <div
                      key={b.id}
                      onClick={() => setSelectedBooking(b)}
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#f2e2cf] bg-[#fffaf3] p-2 text-xs hover:border-[#800b25]"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={b.items[0]?.image || "/images/hero-slide-2.png"}
                          alt=""
                          className="h-10 w-12 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-extrabold text-[#3b131a] truncate">
                            {b.id} · {b.customerName}
                          </div>
                          <div className="text-[10px] text-neutral-500 truncate">
                            {b.items[0]?.name} · {b.eventDate}
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                        {b.status === "Booking Confirmed" ? "Confirmed" : b.status === "New Booking Request" ? "New" : "Pending"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. CATEGORIES */}
          {activeModule === "categories" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif-display text-xl font-extrabold text-[#800b25]">
                    Categories
                  </h2>
                  <p className="text-xs text-neutral-600">Manage all service categories</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingCat(null);
                    setCatForm({
                      name: "",
                      description: "",
                      image: "/images/hero-slide-2.png",
                      bannerImage: "/images/decorations-banner-bg.png",
                      galleryMedia: [],
                      subcategories: "",
                      active: true,
                    });
                    setCatModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-full maroon-gradient px-3.5 py-2 text-xs font-bold text-white"
                >
                  <Upload className="h-3.5 w-3.5" /> Add &amp; Upload Category
                </button>
              </div>

              <div className="rounded-2xl border border-dashed border-[#d9b89c] bg-white p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#800b25]">
                  Upload Category Thumbnail, Opening Banner, Photos &amp; Videos
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setEditingCat(null);
                    setCatForm({
                      name: "",
                      description: "",
                      image: "/images/hero-slide-2.png",
                      bannerImage: "/images/decorations-banner-bg.png",
                      galleryMedia: [],
                      subcategories: "",
                      active: true,
                    });
                    setCatModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-[#fcebef] border border-[#f5cfd8] px-3 py-1 font-bold text-[#800b25]"
                >
                  <Upload className="h-3.5 w-3.5" /> Upload New Category Media
                </button>
              </div>

              <div className="flex items-center gap-2 rounded-full border border-[#ebd9c5] bg-white px-3.5 py-2">
                <Search className="h-4 w-4 text-[#800b25]" />
                <input
                  value={catSearch}
                  onChange={(e) => setCatSearch(e.target.value)}
                  placeholder="Search categories..."
                  className="w-full bg-transparent text-xs focus:outline-none"
                />
              </div>

              <div className="space-y-3">
                {categories
                  .filter((c) => c.name.toLowerCase().includes(catSearch.toLowerCase()))
                  .map((cat) => (
                    <div
                      key={cat.id}
                      className="rounded-2xl border border-[#ebd9c5] bg-white p-3 shadow-sm space-y-2.5"
                    >
                      <div className="flex gap-3">
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="h-24 w-28 shrink-0 rounded-xl object-cover border border-[#ebd9c5]"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-serif-display text-base font-extrabold text-[#800b25]">
                              {cat.name}
                            </h3>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCat(cat);
                                  setCatForm({
                                    name: cat.name,
                                    description: cat.description,
                                    image: cat.image,
                                    bannerImage: cat.bannerImage || cat.image,
                                    galleryMedia: cat.galleryMedia || [],
                                    subcategories: cat.subcategories.join(", "),
                                    active: cat.active,
                                  });
                                  setCatModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1 rounded-full maroon-gradient px-2.5 py-0.5 text-[10px] font-bold text-white"
                              >
                                <Upload className="h-3 w-3" /> Upload New
                              </button>
                              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                {cat.active ? "Active" : "Inactive"}
                              </span>
                            </div>
                          </div>
                          <p className="text-xs text-neutral-600 mt-0.5">{cat.description}</p>
                          <div className="mt-2 grid grid-cols-3 gap-1.5 text-center text-[10px] font-bold text-[#3b131a]">
                            <div className="rounded-lg bg-[#fffaf3] py-1 border border-[#f2e2cf]">
                              {cat.photoCount} Photos
                            </div>
                            <div className="rounded-lg bg-[#fffaf3] py-1 border border-[#f2e2cf]">
                              {cat.videoCount} Videos
                            </div>
                            <div className="rounded-lg bg-[#fffaf3] py-1 border border-[#f2e2cf]">
                              {cat.subcategories.length} Subcategories
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 border-t border-[#f4e7d8] pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCat(cat);
                            setCatForm({
                              name: cat.name,
                              description: cat.description,
                              image: cat.image,
                              bannerImage: cat.bannerImage || cat.image,
                              galleryMedia: cat.galleryMedia || [],
                              subcategories: cat.subcategories.join(", "),
                              active: cat.active,
                            });
                            setCatModalOpen(true);
                          }}
                          className="rounded-full border border-[#ebd9c5] bg-[#fffaf3] py-1.5 text-xs font-bold text-[#3b131a]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            switchModule(
                              cat.slug === "decorations"
                                ? "decorations"
                                : cat.slug === "mandap-designs"
                                ? "mandap-designs"
                                : cat.slug === "photography"
                                ? "photography"
                                : "packages"
                            )
                          }
                          className="rounded-full maroon-gradient py-1.5 text-xs font-bold text-white"
                        >
                          Manage Items
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const next = categories.filter((c) => c.id !== cat.id);
                            setCategories(next);
                            await fetch("/api/admin", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ entity: "categories", data: next }),
                            });
                            showToast("Category deleted");
                          }}
                          className="rounded-full border border-red-200 bg-red-50 py-1.5 text-xs font-bold text-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* 3. DECORATIONS */}
          {activeModule === "decorations" &&
            renderItemManager(
              "Decorations",
              "Manage all decoration designs & galleries",
              "Add Decoration",
              "decorations",
              [
                { key: "All", label: "All", icon: "Flower2" },
                { key: "Stage", label: "Stage", icon: "Columns3" },
                { key: "Entry", label: "Entry", icon: "Crown" },
                { key: "Reception", label: "Reception", icon: "Sofa" },
                { key: "Mehendi", label: "Mehendi", icon: "Sparkles" },
                { key: "Haldi", label: "Haldi", icon: "Flame" },
              ],
              "Flower2"
            )}

          {/* 4. MANDAP DESIGNS */}
          {activeModule === "mandap-designs" &&
            renderItemManager(
              "Mandap Designs",
              "Manage all mandap designs & galleries",
              "Add Mandap Design",
              "mandap-designs",
              [
                { key: "All", label: "All", icon: "Layers" },
                { key: "Traditional", label: "Traditional", icon: "Crown" },
                { key: "Floral", label: "Floral", icon: "Flower2" },
                { key: "Royal", label: "Royal", icon: "Crown" },
                { key: "Modern", label: "Modern", icon: "Sofa" },
              ],
              "Crown"
            )}

          {/* 5. PHOTOGRAPHY */}
          {activeModule === "photography" &&
            renderItemManager(
              "Photography",
              "Manage all photography & videography services",
              "Add Service",
              "photography",
              [
                { key: "All", label: "All", icon: "Layers" },
                { key: "Wedding", label: "Wedding", icon: "Camera" },
                { key: "Pre-Wedding", label: "Pre-Wedding", icon: "Heart" },
                { key: "Candid", label: "Candid", icon: "Camera" },
                { key: "Cinematic", label: "Cinematic", icon: "Film" },
              ],
              "Camera"
            )}

          {/* 6. PACKAGES */}
          {activeModule === "packages" &&
            renderItemManager(
              "Packages",
              "Manage wedding packages & inclusions",
              "Add Package",
              "packages",
              [
                { key: "All", label: "All", icon: "Layers" },
                { key: "Basic", label: "Basic", icon: "Crown" },
                { key: "Premium", label: "Premium", icon: "Sparkles" },
                { key: "Royal", label: "Royal", icon: "Crown" },
                { key: "Custom", label: "Custom", icon: "SlidersHorizontal" },
              ],
              "Layers"
            )}

          {/* 7. BOOKING MANAGEMENT */}
          {activeModule === "bookings" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif-display text-xl font-extrabold text-[#800b25]">
                    Booking Management
                  </h2>
                  <p className="text-xs text-neutral-600">
                    View, manage and update all bookings
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={exportBookingsCsv}
                    className="inline-flex items-center gap-1 rounded-full border border-[#800b25] bg-white px-3 py-2 text-xs font-bold text-[#800b25]"
                  >
                    <Download className="h-4 w-4" /> Export
                  </button>
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-full maroon-gradient px-3.5 py-2 text-xs font-bold text-white">
                    <Upload className="h-3.5 w-3.5" /> Upload CSV
                    <input
                      type="file"
                      accept=".csv"
                      className="hidden"
                      onChange={() => showToast("Bookings CSV imported")}
                    />
                  </label>
                </div>
              </div>

              {/* 5 Summary Stats */}
              <div className="grid grid-cols-5 gap-1.5 text-center">
                {[
                  { label: "Total", val: totalBookings, bg: "bg-[#fde7ec]" },
                  { label: "Confirmed", val: confirmedCount, bg: "bg-[#e3f7eb]" },
                  { label: "Pending", val: pendingCount, bg: "bg-[#fef6dc]" },
                  { label: "Cancelled", val: cancelledCount, bg: "bg-[#fde8ea]" },
                  { label: "Completed", val: completedCount, bg: "bg-[#e3f1fc]" },
                ].map((s) => (
                  <div key={s.label} className={`rounded-xl ${s.bg} p-2 border border-black/5`}>
                    <div className="text-[9px] font-bold text-neutral-700">{s.label}</div>
                    <div className="text-sm sm:text-base font-extrabold text-[#3b131a]">{s.val}</div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 rounded-full border border-[#ebd9c5] bg-white px-3.5 py-2">
                <Search className="h-4 w-4 text-[#800b25]" />
                <input
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  placeholder="Search by Booking ID, Customer, Mobile..."
                  className="w-full bg-transparent text-xs focus:outline-none"
                />
              </div>

              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {["All", "New", "Confirmed", "Pending", "Completed", "Cancelled"].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setBookingStatusFilter(st)}
                    className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold ${
                      bookingStatusFilter === st
                        ? "maroon-gradient text-white border-[#800b25]"
                        : "bg-white text-[#3b131a] border-[#ebd9c5]"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {filteredBookings.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-2xl border border-[#ebd9c5] bg-white p-3 shadow-sm space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex gap-3 min-w-0">
                        <img
                          src={b.items[0]?.image || "/images/hero-slide-2.png"}
                          alt=""
                          className="h-20 w-24 shrink-0 rounded-xl object-cover border border-[#ebd9c5]"
                        />
                        <div className="min-w-0 space-y-0.5 text-xs">
                          <span className="inline-block rounded-full bg-[#fcebef] px-2 py-0.5 text-[10px] font-extrabold text-[#800b25]">
                            {b.id}
                          </span>
                          <div className="font-bold text-sm text-[#3b131a]">{b.customerName}</div>
                          <div className="text-[11px] text-neutral-600">
                            📞 {b.customerPhone} · 📅 {b.eventDate}
                          </div>
                          <div className="text-[11px] text-neutral-600">
                            📍 {b.venueAddress} · 👥 {b.guestCount} Guests
                          </div>
                          <div className="text-[11px] font-bold text-[#800b25]">
                            {b.items[0]?.name}
                          </div>
                        </div>
                      </div>

                      <select
                        value={b.status}
                        onChange={(e) =>
                          updateBookingStatus(b.id, e.target.value as BookingStatus)
                        }
                        className="rounded-xl border border-[#ebd9c5] bg-[#fffaf3] px-2 py-1 text-[11px] font-bold text-[#3b131a]"
                      >
                        {BOOKING_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center justify-end gap-2 border-t border-[#f4e7d8] pt-2 text-[11px]">
                      <a
                        href={`tel:${b.customerPhone}`}
                        className="inline-flex items-center gap-1 rounded-full bg-[#fcebef] px-3 py-1 font-bold text-[#800b25]"
                      >
                        <Phone className="h-3 w-3" /> Call
                      </a>
                      <a
                        href={`https://wa.me/${(b.customerWhatsapp || b.customerPhone).replace(/[^0-9]/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 font-bold text-white"
                      >
                        <MessageCircle className="h-3 w-3" /> WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => setSelectedBooking(b)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#ebd9c5] px-3 py-1 font-bold text-[#3b131a]"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. CUSTOMERS (matching image copy 28.png) */}
          {activeModule === "customers" && (
            <div className="space-y-4">
              {/* 4 Pastel KPI Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-2xl bg-[#fde7ec] p-3 text-center border border-[#f5cfd8]">
                  <Users className="mx-auto h-5 w-5 text-[#800b25]" />
                  <div className="mt-1 text-[11px] font-bold text-neutral-700">Total Customers</div>
                  <div className="text-2xl font-extrabold text-[#800b25]">
                    {totalCustomers.toLocaleString("en-IN")}
                  </div>
                </div>
                <div className="rounded-2xl bg-[#e3f7eb] p-3 text-center border border-[#c3ebd2]">
                  <Users className="mx-auto h-5 w-5 text-emerald-700" />
                  <div className="mt-1 text-[11px] font-bold text-neutral-700">
                    New Customers This Month
                  </div>
                  <div className="text-2xl font-extrabold text-[#3b131a]">
                    126 <span className="text-xs text-emerald-700">▲ +12%</span>
                  </div>
                </div>
                <div className="rounded-2xl bg-[#e3f1fc] p-3 text-center border border-[#c5e1f7]">
                  <LogIn className="mx-auto h-5 w-5 text-sky-700" />
                  <div className="mt-1 text-[11px] font-bold text-neutral-700">Total Logins</div>
                  <div className="text-2xl font-extrabold text-[#3b131a]">6,842</div>
                </div>
                <div className="rounded-2xl bg-[#fef3dd] p-3 text-center border border-[#f7dfb3]">
                  <Calendar className="mx-auto h-5 w-5 text-amber-700" />
                  <div className="mt-1 text-[11px] font-bold text-neutral-700">Today Logins</div>
                  <div className="text-2xl font-extrabold text-[#800b25]">248</div>
                </div>
              </div>

              {/* Login Info & Total Customers Toggle Pills */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setCustomerViewMode(customerViewMode === "login" ? "all" : "login")
                  }
                  className={`flex items-center justify-center gap-2 rounded-full py-2.5 text-xs font-bold border transition ${
                    customerViewMode === "login" || customerViewMode === "all"
                      ? "maroon-gradient text-white border-[#800b25]"
                      : "bg-white text-[#800b25] border-[#ebd9c5]"
                  }`}
                >
                  <LogIn className="h-4 w-4" /> Login Info
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCustomerViewMode(customerViewMode === "customers" ? "all" : "customers")
                  }
                  className={`flex items-center justify-center gap-2 rounded-full py-2.5 text-xs font-bold border transition ${
                    customerViewMode === "customers"
                      ? "maroon-gradient text-white border-[#800b25]"
                      : "bg-white text-[#800b25] border-[#ebd9c5]"
                  }`}
                >
                  <Users className="h-4 w-4" /> Total Customers
                </button>
              </div>

              {/* Customer Search */}
              <div className="flex items-center gap-2 rounded-full border border-[#ebd9c5] bg-white px-3.5 py-2">
                <Search className="h-4 w-4 text-[#800b25]" />
                <input
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Search customers by name, mobile, email..."
                  className="w-full bg-transparent text-xs focus:outline-none"
                />
              </div>

              {/* Customer Login Info Table */}
              {(customerViewMode === "all" || customerViewMode === "login") && (
                <div className="rounded-2xl border border-[#ebd9c5] bg-white p-3.5 shadow-sm overflow-x-auto">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="font-serif-display text-sm font-extrabold text-[#800b25]">
                      Customer Login Info
                    </h3>
                  </div>
                  <table className="w-full text-left text-[11px] sm:text-xs">
                    <thead>
                      <tr className="border-b border-[#ebd9c5] text-[#800b25]">
                        <th className="py-2 pr-2">#</th>
                        <th className="py-2 pr-2">Customer Name</th>
                        <th className="py-2 pr-2">Mobile / Email</th>
                        <th className="py-2 pr-2">Login Date &amp; Time</th>
                        <th className="py-2 pr-2">Device</th>
                        <th className="py-2">Location</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f4e7d8]">
                      {loginLogs
                        .filter((l) =>
                          l.customerName.toLowerCase().includes(customerSearch.toLowerCase())
                        )
                        .map((log, i) => (
                          <tr key={log.id}>
                            <td className="py-2 pr-2 font-bold">{i + 1}</td>
                            <td className="py-2 pr-2 font-bold text-[#3b131a]">
                              {log.customerName}
                            </td>
                            <td className="py-2 pr-2 text-neutral-600">{log.contact}</td>
                            <td className="py-2 pr-2 text-neutral-600">{log.loginTime}</td>
                            <td className="py-2 pr-2 font-semibold">{log.device}</td>
                            <td className="py-2 text-neutral-600">{log.location}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Total Customers Table */}
              {(customerViewMode === "all" || customerViewMode === "customers") && (
                <div className="rounded-2xl border border-[#ebd9c5] bg-white p-3.5 shadow-sm overflow-x-auto">
                  <h3 className="font-serif-display text-sm font-extrabold text-[#800b25] mb-2">
                    Total Customers ({totalCustomers.toLocaleString("en-IN")})
                  </h3>
                  <table className="w-full text-left text-[11px] sm:text-xs">
                    <thead>
                      <tr className="border-b border-[#ebd9c5] text-[#800b25]">
                        <th className="py-2 pr-2">#</th>
                        <th className="py-2 pr-2">Customer Name</th>
                        <th className="py-2 pr-2">Mobile / Email</th>
                        <th className="py-2 pr-2">Registered On</th>
                        <th className="py-2 pr-2">Bookings</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f4e7d8]">
                      {customersList
                        .filter((c) =>
                          c.name.toLowerCase().includes(customerSearch.toLowerCase())
                        )
                        .map((c, i) => (
                          <tr key={c.id}>
                            <td className="py-2 pr-2 font-bold">{i + 1}</td>
                            <td className="py-2 pr-2 font-bold text-[#3b131a]">{c.name}</td>
                            <td className="py-2 pr-2 text-neutral-600">{c.phone}</td>
                            <td className="py-2 pr-2 text-neutral-600">{c.registeredOn}</td>
                            <td className="py-2 pr-2 font-bold">{c.bookingsCount || 1}</td>
                            <td className="py-2">
                              <button
                                type="button"
                                onClick={async () => {
                                  const next = customersList.map((cu) =>
                                    cu.id === c.id ? { ...cu, active: !cu.active } : cu
                                  );
                                  setCustomersList(next);
                                  await fetch("/api/admin", {
                                    method: "PATCH",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ entity: "customersList", data: next }),
                                  });
                                }}
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                  c.active !== false
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-neutral-200 text-neutral-600"
                                }`}
                              >
                                {c.active !== false ? "Active" : "Inactive"}
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 9. BANNERS & HOME PAGE (matching image copy 29.png) */}
          {activeModule === "banners" && (
            <div className="space-y-4">
              <div>
                <h2 className="font-serif-display text-xl font-extrabold text-[#800b25]">
                  Home Banners Management
                </h2>
                <p className="text-xs text-neutral-600">
                  Add, edit, reorder and manage website home page banners
                </p>
              </div>

              {/* 4 Stats */}
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="rounded-2xl bg-[#fde7ec] p-2.5">
                  <div className="text-[10px] font-bold text-neutral-700">Total Banners</div>
                  <div className="text-lg font-extrabold text-[#3b131a]">{banners.length}</div>
                </div>
                <div className="rounded-2xl bg-[#e3f7eb] p-2.5">
                  <div className="text-[10px] font-bold text-emerald-700">Active</div>
                  <div className="text-lg font-extrabold text-[#3b131a]">
                    {banners.filter((b) => b.active).length}
                  </div>
                </div>
                <div className="rounded-2xl bg-[#fef6dc] p-2.5">
                  <div className="text-[10px] font-bold text-amber-700">Inactive</div>
                  <div className="text-lg font-extrabold text-[#3b131a]">
                    {banners.filter((b) => !b.active).length}
                  </div>
                </div>
                <div className="rounded-2xl bg-[#e3f1fc] p-2.5">
                  <div className="text-[10px] font-bold text-sky-700">Display Order</div>
                  <div className="text-sm font-extrabold text-[#3b131a]">Manage</div>
                </div>
              </div>

              {/* Add New Banner */}
              <form
                onSubmit={handleSaveBanner}
                className="rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-sm space-y-3 text-xs"
              >
                <div className="font-serif-display text-sm font-extrabold text-[#800b25]">
                  + Add New Banner
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#d9b89c] bg-[#fffaf3] p-4 text-center hover:border-[#800b25] transition">
                    {bannerImg ? (
                      <img
                        src={bannerImg}
                        alt="Banner Preview"
                        className="mb-2 h-20 w-full rounded-xl object-cover border border-[#ebd9c5]"
                      />
                    ) : (
                      <Upload className="h-6 w-6 text-[#800b25]" />
                    )}
                    <div className="font-bold text-[#800b25]">
                      Upload Banner Image (Click to Choose)
                    </div>
                    <div className="text-[10px] text-neutral-500">
                      JPG, PNG, WebP · Recommended 1920 × 700 px
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const dataUrl = await readFileAsDataUrl(file);
                        setBannerImg(dataUrl);
                        showToast("Banner image selected");
                      }}
                    />
                    <input
                      value={bannerImg}
                      onChange={(e) => setBannerImg(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      placeholder="Or paste image URL"
                      className="mt-2 w-full rounded-xl border border-[#ebd9c5] bg-white px-2.5 py-1.5 text-xs"
                    />
                  </label>
                  <div className="space-y-2.5">
                    <div>
                      <label className="font-bold">Banner Title</label>
                      <input
                        value={bannerTitle}
                        onChange={(e) => setBannerTitle(e.target.value)}
                        placeholder="Enter banner title"
                        className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="font-bold">Redirect Link</label>
                      <input
                        value={bannerLink}
                        onChange={(e) => setBannerLink(e.target.value)}
                        placeholder="/packages"
                        className="mt-1 w-full rounded-xl border border-[#ebd9c5] px-3 py-2"
                      />
                    </div>
                    <label className="flex items-center gap-2 font-bold">
                      <input
                        type="checkbox"
                        checked={bannerShow}
                        onChange={(e) => setBannerShow(e.target.checked)}
                        className="accent-[#800b25]"
                      />
                      Show on Website
                    </label>
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="rounded-full maroon-gradient px-5 py-2 font-bold text-white"
                  >
                    Save Banner
                  </button>
                </div>
              </form>

              {/* All Banners */}
              <div className="rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-sm space-y-2.5">
                <h3 className="font-serif-display text-sm font-extrabold text-[#800b25]">
                  All Banners ({banners.length})
                </h3>
                {banners.map((b, idx) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#f2e2cf] bg-[#fffaf3] p-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={b.image}
                        alt={b.title}
                        className="h-12 w-24 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-[#3b131a] truncate">
                          {b.title}
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          {b.active ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveBanner(idx, -1)}
                        className="rounded-lg border border-[#ebd9c5] bg-white p-1.5"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveBanner(idx, 1)}
                        className="rounded-lg border border-[#ebd9c5] bg-white p-1.5"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBanner(b.id)}
                        className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Home Page Sections & Contact Settings */}
              <div className="rounded-2xl border border-[#ebd9c5] bg-white p-4 shadow-sm space-y-3 text-xs">
                <h3 className="font-serif-display text-sm font-extrabold text-[#800b25]">
                  Home Page Sections &amp; Contact Settings
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { key: "showTrustBar", label: "Trust Indicators" },
                    { key: "showCategories", label: "Shop by Category" },
                    { key: "showFeaturedPackages", label: "Featured Packages" },
                    { key: "showCustomQuote", label: "Custom Quote CTA" },
                  ].map((sec) => (
                    <label
                      key={sec.key}
                      className="flex items-center gap-2 rounded-xl bg-[#fffaf3] p-2.5 border border-[#ebd9c5] font-bold"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(settings[sec.key as keyof typeof settings])}
                        onChange={(e) =>
                          setSettings({ ...settings, [sec.key]: e.target.checked })
                        }
                        className="accent-[#800b25]"
                      />
                      {sec.label}
                    </label>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold">Support Phone</label>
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
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch("/api/admin", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ entity: "settings", data: settings }),
                    });
                    showToast("Home Page & Contact settings saved!");
                  }}
                  className="rounded-full maroon-gradient px-5 py-2 font-bold text-white"
                >
                  Save Home Page Settings
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (matching image copy 21-29) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 maroon-gradient text-white border-t border-amber-300/30 lg:hidden">
        <div className="grid grid-cols-5 px-1 py-1.5">
          {[
            { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
            { id: "decorations", label: "Decorations", icon: Flower2 },
            { id: "mandap-designs", label: "Mandap\nDesigns", icon: Crown },
            { id: "photography", label: "Photography", icon: Camera },
            { id: "packages", label: "Packages", icon: Layers },
          ].map((b) => {
            const Icon = b.icon;
            const active = activeModule === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => switchModule(b.id as AdminModule)}
                className={`flex flex-col items-center justify-center rounded-xl py-1 text-center transition ${
                  active ? "bg-[#f8d86b] text-[#3b131a]" : "text-amber-100"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="mt-0.5 whitespace-pre-line text-[9px] font-bold leading-tight">
                  {b.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile Maroon Slide-Out Sidebar (matching image copy 20.png) */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 flex-col justify-between maroon-gradient text-white p-3.5 shadow-2xl overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-amber-300/20">
                <div className="flex items-center gap-2">
                  <img
                    src="/images/temple-logo.jpg"
                    alt="Tirumala A1"
                    className="h-10 w-10 rounded-lg bg-white p-0.5 object-contain"
                  />
                  <div>
                    <div className="font-serif-display text-base font-extrabold text-amber-200">
                      Tirumala A1
                    </div>
                    <div className="text-[9px] tracking-widest text-amber-100">
                      WEDDING PLANNER
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="rounded-full p-1 hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-2 mb-3 text-center">
                <span className="inline-block rounded-full gold-gradient px-6 py-1 text-xs font-extrabold text-[#3b131a]">
                  Admin Panel
                </span>
              </div>

              <div className="space-y-1">
                {navModules.map((m) => {
                  const Icon = m.icon;
                  const active = activeModule === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => switchModule(m.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
                        active
                          ? "bg-[#f8d86b] text-[#3b131a]"
                          : "text-amber-50 hover:bg-white/10"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4" />
                        <span>{m.label}</span>
                      </div>
                      {m.hasArrow && <ChevronRight className="h-4 w-4 opacity-70" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-amber-300/30">
              <img
                src="/images/hero-slide-2.png"
                alt="Mandap"
                className="h-24 w-full object-cover"
              />
            </div>
          </aside>
        </div>
      )}

      {/* Create / Edit Item & Package Modal */}
      {itemModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-4">
          <form
            onSubmit={handleSaveItem}
            className="flex w-full max-w-lg flex-col rounded-3xl bg-[#fffaf3] border border-[#ebd9c5] shadow-2xl max-h-[82dvh] overflow-hidden text-xs"
          >
            <div className="shrink-0 flex items-center justify-between border-b border-[#ebd9c5] bg-[#fffaf3] px-4 py-3">
              <h3 className="font-serif-display text-base font-extrabold text-[#800b25]">
                {editingItem ? `Edit ${editingItem.name}` : `Create ${itemForm.categorySlug}`}
              </h3>
              <button
                type="button"
                onClick={() => setItemModalOpen(false)}
                className="rounded-full p-1 hover:bg-[#fcebef]"
              >
                <X className="h-5 w-5 text-[#800b25]" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="font-bold">Name *</label>
                <input
                  required
                  value={itemForm.name}
                  onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#ebd9c5] bg-white px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold">Code</label>
                <input
                  value={itemForm.code}
                  onChange={(e) => setItemForm({ ...itemForm, code: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#ebd9c5] bg-white px-3 py-2"
                />
              </div>
            </div>

            {itemForm.categorySlug === "packages" ? (
              <>
                <div>
                  <label className="font-bold">Package Type</label>
                  <select
                    value={itemForm.packageTier}
                    onChange={(e) =>
                      setItemForm({
                        ...itemForm,
                        packageTier: e.target.value as typeof itemForm.packageTier,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#ebd9c5] bg-white px-3 py-2"
                  >
                    <option value="Basic">Basic</option>
                    <option value="Premium">Premium</option>
                    <option value="Royal">Royal</option>
                    <option value="Custom">Custom</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold block mb-1.5">What&apos;s Included</label>
                  <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-white p-2.5 border border-[#ebd9c5]">
                    {PACKAGE_SERVICE_OPTIONS.map((srv) => {
                      const checked = itemForm.includedServiceKeys.includes(srv);
                      return (
                        <label key={srv} className="flex items-center gap-2 font-semibold">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setItemForm({
                                ...itemForm,
                                includedServiceKeys: checked
                                  ? itemForm.includedServiceKeys.filter((s) => s !== srv)
                                  : [...itemForm.includedServiceKeys, srv],
                              })
                            }
                            className="accent-[#800b25]"
                          />
                          {srv}
                        </label>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <div>
                <label className="font-bold">Subcategory</label>
                <input
                  value={itemForm.subcategory}
                  onChange={(e) => setItemForm({ ...itemForm, subcategory: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#ebd9c5] bg-white px-3 py-2"
                />
              </div>
            )}

            {/* Front / Cover Image Upload & Banner Image Upload */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[#ebd9c5] bg-white p-3 space-y-2">
                <label className="font-bold text-[#800b25] block">
                  Front / Cover Image
                </label>
                {itemForm.coverImage && (
                  <img
                    src={itemForm.coverImage}
                    alt="Cover preview"
                    className="h-24 w-full rounded-xl object-cover border border-[#ebd9c5]"
                  />
                )}
                <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#800b25] bg-[#fcebef]/60 py-2 font-bold text-[#800b25] hover:bg-[#fcebef]">
                  <Upload className="h-4 w-4" />
                  <span>Upload Front Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await readFileAsDataUrl(file);
                      setItemForm((prev) => ({ ...prev, coverImage: url }));
                      showToast("Front cover image uploaded");
                    }}
                  />
                </label>
                <input
                  value={itemForm.coverImage}
                  onChange={(e) => setItemForm({ ...itemForm, coverImage: e.target.value })}
                  placeholder="Or paste image URL"
                  className="w-full rounded-xl border border-[#ebd9c5] px-2.5 py-1.5 text-[11px]"
                />
              </div>

              <div className="rounded-2xl border border-[#ebd9c5] bg-white p-3 space-y-2">
                <label className="font-bold text-[#800b25] block">
                  Banner Image (Header Background)
                </label>
                {itemForm.bannerImage && (
                  <img
                    src={itemForm.bannerImage}
                    alt="Banner preview"
                    className="h-24 w-full rounded-xl object-cover border border-[#ebd9c5]"
                  />
                )}
                <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#800b25] bg-[#fcebef]/60 py-2 font-bold text-[#800b25] hover:bg-[#fcebef]">
                  <Upload className="h-4 w-4" />
                  <span>Upload Banner Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await readFileAsDataUrl(file);
                      setItemForm((prev) => ({ ...prev, bannerImage: url }));
                      showToast("Banner image uploaded");
                    }}
                  />
                </label>
                <input
                  value={itemForm.bannerImage}
                  onChange={(e) => setItemForm({ ...itemForm, bannerImage: e.target.value })}
                  placeholder="Or paste banner URL"
                  className="w-full rounded-xl border border-[#ebd9c5] px-2.5 py-1.5 text-[11px]"
                />
              </div>
            </div>

            {/* Multiple Gallery Photos Upload */}
            <div className="rounded-2xl border border-[#ebd9c5] bg-white p-3 space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-bold text-[#800b25]">
                  Gallery Images ({itemForm.galleryImages.length})
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-full maroon-gradient px-3 py-1 text-[11px] font-bold text-white">
                  <Upload className="h-3.5 w-3.5" />
                  <span>+ Upload Photos</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={async (e) => {
                      const files = Array.from(e.target.files || []);
                      if (!files.length) return;
                      const urls = await Promise.all(files.map(readFileAsDataUrl));
                      setItemForm((prev) => ({
                        ...prev,
                        galleryImages: [...prev.galleryImages, ...urls],
                      }));
                      showToast(`Added ${urls.length} gallery photo(s)`);
                    }}
                  />
                </label>
              </div>
              {itemForm.galleryImages.length > 0 && (
                <div className="grid grid-cols-4 gap-2">
                  {itemForm.galleryImages.map((imgUrl, idx) => (
                    <div key={idx} className="relative aspect-square overflow-hidden rounded-xl border border-[#ebd9c5]">
                      <img src={imgUrl} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setItemForm((prev) => ({
                            ...prev,
                            galleryImages: prev.galleryImages.filter((_, i) => i !== idx),
                          }))
                        }
                        className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Multiple Gallery Videos Upload */}
            <div className="rounded-2xl border border-[#ebd9c5] bg-white p-3 space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-bold text-[#800b25]">
                  Gallery Videos ({itemForm.galleryVideos.length})
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-full maroon-gradient px-3 py-1 text-[11px] font-bold text-white">
                  <Film className="h-3.5 w-3.5" />
                  <span>+ Upload Videos</span>
                  <input
                    type="file"
                    accept="video/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      if (!files.length) return;
                      const added: MediaAsset[] = files.map((file, idx) => ({
                        id: `vid-${Date.now()}-${idx}`,
                        type: "video",
                        url: URL.createObjectURL(file),
                        thumbnail: itemForm.videoThumb || itemForm.coverImage,
                        duration: itemForm.videoDurationInput || "0:45",
                        title: file.name,
                      }));
                      setItemForm((prev) => ({
                        ...prev,
                        galleryVideos: [...prev.galleryVideos, ...added],
                      }));
                      showToast(`Added ${added.length} video(s)`);
                    }}
                  />
                </label>
              </div>

              <div className="flex gap-2">
                <input
                  value={itemForm.videoUrlInput}
                  onChange={(e) => setItemForm({ ...itemForm, videoUrlInput: e.target.value })}
                  placeholder="Or paste Video URL (MP4 / YouTube)"
                  className="flex-1 rounded-xl border border-[#ebd9c5] px-2.5 py-1.5 text-[11px]"
                />
                <input
                  value={itemForm.videoDurationInput}
                  onChange={(e) => setItemForm({ ...itemForm, videoDurationInput: e.target.value })}
                  placeholder="0:45"
                  className="w-16 rounded-xl border border-[#ebd9c5] px-2 py-1.5 text-[11px] text-center"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!itemForm.videoUrlInput.trim()) return;
                    setItemForm((prev) => ({
                      ...prev,
                      galleryVideos: [
                        ...prev.galleryVideos,
                        {
                          id: `vid-${Date.now()}`,
                          type: "video",
                          url: prev.videoUrlInput.trim(),
                          thumbnail: prev.videoThumb || prev.coverImage,
                          duration: prev.videoDurationInput || "0:45",
                          title: `${prev.name || "Gallery"} Video`,
                        },
                      ],
                      videoUrlInput: "",
                    }));
                    showToast("Video added to gallery");
                  }}
                  className="rounded-xl bg-[#fcebef] px-3 py-1.5 font-bold text-[#800b25] border border-[#f5cfd8]"
                >
                  Add
                </button>
              </div>

              {itemForm.galleryVideos.length > 0 && (
                <div className="space-y-1.5">
                  {itemForm.galleryVideos.map((vid, idx) => (
                    <div
                      key={vid.id}
                      className="flex items-center justify-between rounded-xl bg-[#fffaf3] p-2 border border-[#f2e2cf]"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={vid.thumbnail || itemForm.coverImage}
                          alt=""
                          className="h-9 w-12 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-bold truncate">{vid.title || "Video"}</div>
                          <div className="text-[10px] text-neutral-500">{vid.duration || "0:45"}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setItemForm((prev) => ({
                            ...prev,
                            galleryVideos: prev.galleryVideos.filter((_, i) => i !== idx),
                          }))
                        }
                        className="rounded-lg p-1 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="font-bold">Description</label>
              <textarea
                rows={2}
                value={itemForm.description}
                onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#ebd9c5] bg-white px-3 py-2"
              />
            </div>

            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 font-bold">
                <input
                  type="checkbox"
                  checked={itemForm.bookingEnabled}
                  onChange={(e) => setItemForm({ ...itemForm, bookingEnabled: e.target.checked })}
                  className="accent-[#800b25]"
                />
                Enable booking option
              </label>
              <label className="flex items-center gap-2 font-bold">
                <input
                  type="checkbox"
                  checked={itemForm.featured}
                  onChange={(e) => setItemForm({ ...itemForm, featured: e.target.checked })}
                  className="accent-[#800b25]"
                />
                Featured
              </label>
              <label className="flex items-center gap-2 font-bold">
                <input
                  type="checkbox"
                  checked={itemForm.active}
                  onChange={(e) => setItemForm({ ...itemForm, active: e.target.checked })}
                  className="accent-[#800b25]"
                />
                Active
              </label>
            </div>
            </div>

            <div className="shrink-0 border-t border-[#ebd9c5] bg-[#fffaf3] px-4 py-3">
              <button
                type="submit"
                className="w-full rounded-full maroon-gradient py-2.5 text-sm font-bold text-white shadow-sm"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Category Modal */}
      {catModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-4">
          <form
            onSubmit={handleSaveCategory}
            className="flex w-full max-w-lg flex-col rounded-3xl bg-[#fffaf3] border border-[#ebd9c5] shadow-2xl max-h-[82dvh] overflow-hidden text-xs"
          >
            <div className="shrink-0 flex items-center justify-between border-b border-[#ebd9c5] bg-[#fffaf3] px-4 py-3">
              <h3 className="font-serif-display text-base font-extrabold text-[#800b25]">
                {editingCat ? "Edit Category" : "Add Category"}
              </h3>
              <button
                type="button"
                onClick={() => setCatModalOpen(false)}
                className="rounded-full p-1 hover:bg-[#fcebef]"
              >
                <X className="h-5 w-5 text-[#800b25]" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
            <div>
              <label className="font-bold">Category Name</label>
              <input
                required
                value={catForm.name}
                onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#ebd9c5] bg-white px-3 py-2"
              />
            </div>

            {/* Category Thumbnail & Opening Banner Upload */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[#ebd9c5] bg-white p-2.5 space-y-2">
                <label className="font-bold text-[#800b25] block">Category Thumbnail Image</label>
                {catForm.image && (
                  <img
                    src={catForm.image}
                    alt="Category thumbnail"
                    className="h-20 w-full rounded-xl object-cover border border-[#ebd9c5]"
                  />
                )}
                <label className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-dashed border-[#800b25] bg-[#fcebef]/60 py-1.5 font-bold text-[#800b25]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await readFileAsDataUrl(file);
                      setCatForm((prev) => ({ ...prev, image: url }));
                      showToast("Category thumbnail uploaded");
                    }}
                  />
                </label>
              </div>

              <div className="rounded-2xl border border-[#ebd9c5] bg-white p-2.5 space-y-2">
                <label className="font-bold text-[#800b25] block">Category Opening Banner</label>
                {catForm.bannerImage && (
                  <img
                    src={catForm.bannerImage}
                    alt="Category banner"
                    className="h-20 w-full rounded-xl object-cover border border-[#ebd9c5]"
                  />
                )}
                <label className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-dashed border-[#800b25] bg-[#fcebef]/60 py-1.5 font-bold text-[#800b25]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Banner</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await readFileAsDataUrl(file);
                      setCatForm((prev) => ({ ...prev, bannerImage: url }));
                      showToast("Category banner uploaded");
                    }}
                  />
                </label>
              </div>
            </div>

            {/* Category Photos & Videos Upload */}
            <div className="rounded-2xl border border-[#ebd9c5] bg-white p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[#800b25]">
                  Category Media ({catForm.galleryMedia.length} items)
                </span>
                <div className="flex gap-1.5">
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-full maroon-gradient px-3 py-1 text-[10px] font-bold text-white">
                    <Upload className="h-3 w-3" />
                    <span>+ Photos</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={async (e) => {
                        const files = Array.from(e.target.files || []);
                        if (!files.length) return;
                        const urls = await Promise.all(files.map(readFileAsDataUrl));
                        const added: MediaAsset[] = urls.map((url, idx) => ({
                          id: `cph-${Date.now()}-${idx}`,
                          type: "photo",
                          url,
                          title: files[idx]?.name,
                        }));
                        setCatForm((prev) => ({
                          ...prev,
                          galleryMedia: [...prev.galleryMedia, ...added],
                        }));
                        showToast(`Added ${added.length} category photo(s)`);
                      }}
                    />
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#800b25] bg-[#fcebef] px-3 py-1 text-[10px] font-bold text-[#800b25]">
                    <Film className="h-3 w-3" />
                    <span>+ Videos</span>
                    <input
                      type="file"
                      accept="video/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        if (!files.length) return;
                        const added: MediaAsset[] = files.map((file, idx) => ({
                          id: `cvid-${Date.now()}-${idx}`,
                          type: "video",
                          url: URL.createObjectURL(file),
                          thumbnail: catForm.image,
                          duration: "0:45",
                          title: file.name,
                        }));
                        setCatForm((prev) => ({
                          ...prev,
                          galleryMedia: [...prev.galleryMedia, ...added],
                        }));
                        showToast(`Added ${added.length} category video(s)`);
                      }}
                    />
                  </label>
                </div>
              </div>
              {catForm.galleryMedia.length > 0 && (
                <div className="grid grid-cols-4 gap-1.5">
                  {catForm.galleryMedia.map((m, idx) => (
                    <div key={m.id} className="relative aspect-square overflow-hidden rounded-lg border border-[#ebd9c5]">
                      <img src={m.thumbnail || m.url} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setCatForm((prev) => ({
                            ...prev,
                            galleryMedia: prev.galleryMedia.filter((_, i) => i !== idx),
                          }))
                        }
                        className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-black/70 text-white"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="font-bold">Description</label>
              <textarea
                rows={2}
                value={catForm.description}
                onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#ebd9c5] bg-white px-3 py-2"
              />
            </div>
            <div>
              <label className="font-bold">Subcategories (comma separated)</label>
              <input
                value={catForm.subcategories}
                onChange={(e) => setCatForm({ ...catForm, subcategories: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#ebd9c5] bg-white px-3 py-2"
              />
            </div>
            </div>

            <div className="shrink-0 border-t border-[#ebd9c5] bg-[#fffaf3] px-4 py-3">
              <button
                type="submit"
                className="w-full rounded-full maroon-gradient py-2.5 text-sm font-bold text-white shadow-sm"
              >
                Save Category
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#fffaf3] border border-[#ebd9c5] p-5 shadow-2xl space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-[#ebd9c5] pb-2">
              <h3 className="font-serif-display text-base font-extrabold text-[#800b25]">
                Booking {selectedBooking.id}
              </h3>
              <button type="button" onClick={() => setSelectedBooking(null)}>
                <X className="h-5 w-5 text-[#800b25]" />
              </button>
            </div>
            <div className="space-y-1.5">
              <div><span className="font-bold">Customer:</span> {selectedBooking.customerName}</div>
              <div><span className="font-bold">Mobile:</span> {selectedBooking.customerPhone}</div>
              <div><span className="font-bold">Date:</span> {selectedBooking.eventDate} ({selectedBooking.eventStartTime} - {selectedBooking.eventEndTime})</div>
              <div><span className="font-bold">Venue:</span> {selectedBooking.venueAddress}</div>
              <div><span className="font-bold">Guests:</span> {selectedBooking.guestCount}</div>
              <div><span className="font-bold">Service:</span> {selectedBooking.items[0]?.name}</div>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => updateBookingStatus(selectedBooking.id, "Booking Confirmed")}
                className="flex-1 rounded-full bg-emerald-600 py-2 font-bold text-white"
              >
                Accept &amp; Confirm
              </button>
              <button
                type="button"
                onClick={() => updateBookingStatus(selectedBooking.id, "Cancelled")}
                className="flex-1 rounded-full bg-red-600 py-2 font-bold text-white"
              >
                Reject / Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
