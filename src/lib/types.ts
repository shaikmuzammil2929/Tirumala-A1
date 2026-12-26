export type CategorySlug =
  | "decorations"
  | "mandap-designs"
  | "photography"
  | "packages";

export interface Category {
  id: string;
  slug: CategorySlug;
  name: string;
  shortName: string;
  description: string;
  features: string;
  image: string;
  bannerImage?: string;
  galleryMedia?: MediaAsset[];
  iconName: string;
  subcategories: string[];
  photoCount: number;
  videoCount: number;
  active: boolean;
  displayOrder: number;
}

export interface MediaAsset {
  id: string;
  type: "photo" | "video";
  url: string;
  thumbnail?: string;
  duration?: string;
  title?: string;
}

export interface AddOnService {
  id: string;
  name: string;
  price: number;
  image: string;
}

export interface CatalogItem {
  id: string;
  code: string;
  name: string;
  categorySlug: CategorySlug;
  subcategory?: string;
  type: "package" | "decoration" | "mandap" | "photography";
  packageTier?: "Basic" | "Premium" | "Royal" | "Custom";
  theme: "Traditional" | "Royal" | "Temple" | "Modern" | "Floral";
  badge?: "Popular" | "Best Value" | "Recommended" | "Customizable" | "Featured" | "Royal" | "Custom" | "New";
  highlightTag?: string;
  originalPrice: number;
  price: number;
  rating: number;
  reviewCount: number;
  description: string;
  images: string[];
  bannerImage?: string;
  media: MediaAsset[];
  includes: { icon: string; label: string }[];
  includedServiceKeys?: string[];
  colors: string[];
  customizations: string[];
  addOns: AddOnService[];
  bookingEnabled: boolean;
  featured: boolean;
  popular: boolean;
  latest: boolean;
  active: boolean;
}

export type BookingStatus =
  | "New Booking Request"
  | "Under Review"
  | "Customer Contacted"
  | "Booking Confirmed"
  | "Work in Progress"
  | "Booking Completed"
  | "Cancelled";

export interface BookingItem {
  itemId: string;
  name: string;
  code: string;
  categorySlug?: CategorySlug;
  image: string;
  price: number;
  quantity: number;
  selectedColor?: string;
  addOns: { id: string; name: string; price: number }[];
}

export interface Booking {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerWhatsapp?: string;
  brideName: string;
  groomName: string;
  eventDate: string;
  eventStartTime: string;
  eventEndTime: string;
  venueAddress: string;
  guestCount: number;
  specialInstructions?: string;
  items: BookingItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  tax: number;
  totalAmount: number;
  paidAmount: number;
  pendingBalance: number;
  paymentMethod: "UPI" | "Card" | "Net Banking" | "Offline";
  paymentMode: "Advance" | "Full";
  status: BookingStatus;
  internalNotes?: string;
  createdAt: string;
}

export interface CustomQuoteRequest {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  eventDate: string;
  venue: string;
  decorationDesign: string;
  mandapArrangement: string;
  marriageHall: string;
  accommodationRooms: number;
  cateringMenu: string;
  guestCount: number;
  transport: string;
  photography: string;
  purohitService: boolean;
  poojaMaterials: boolean;
  nadaswaram: boolean;
  flowerArrangements: string;
  expectedBudget: number;
  additionalRequirements: string;
  quotedAmount?: number;
  adminNotes?: string;
  status: "Pending" | "Quoted" | "Accepted" | "Rejected";
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minAmount: number;
  validUntil: string;
  usageLimit: number;
  usedCount: number;
  active: boolean;
  description: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  categorySlug: CategorySlug;
  image: string;
  linkedItemId?: string;
  description: string;
}

export interface CalendarBlock {
  id: string;
  date: string;
  reason: string;
  maxCapacity: number;
}

export interface CustomerAddress {
  id: string;
  label: string;
  venueName: string;
  addressLine: string;
  city: string;
  pincode: string;
  isDefault: boolean;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  whatsapp?: string;
  registeredOn?: string;
  bookingsCount?: number;
  active?: boolean;
  addresses: CustomerAddress[];
}

export interface CustomerLoginLog {
  id: string;
  customerName: string;
  contact: string;
  loginTime: string;
  device: "Android" | "iOS" | "Web";
  location: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: "booking" | "payment" | "offer" | "update";
  read: boolean;
  createdAt: string;
}

export interface BannerSlide {
  id: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  categorySlug?: CategorySlug | "all";
  image: string;
  displayOrder: number;
  active: boolean;
}

export interface WebsiteSettings {
  businessName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  officeAddress: string;
  advancePercentage: number;
  gstPercentage: number;
  showTrustBar: boolean;
  showCategories: boolean;
  showFeaturedPackages: boolean;
  showCustomQuote: boolean;
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: "Super Admin" | "Booking Manager" | "Accountant" | "Catalogue Manager" | "Customer Support";
  active: boolean;
  lastActive: string;
}
