export type CategorySlug =
  | "packages"
  | "decorations"
  | "mandap-designs"
  | "marriage-halls"
  | "accommodation"
  | "transport"
  | "catering"
  | "photography"
  | "pooja-items"
  | "purohit-services"
  | "nadaswaram"
  | "flower-decorations";

export interface Category {
  id: string;
  slug: CategorySlug;
  name: string;
  shortName: string;
  description: string;
  features: string;
  image: string;
  iconName: string;
  active: boolean;
  displayOrder: number;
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
  type: "package" | "decoration" | "service";
  theme: "Traditional" | "Royal" | "Temple" | "Modern" | "Floral";
  badge?: "Popular" | "Best Value" | "Recommended" | "Customizable" | "New";
  highlightTag?: string;
  originalPrice: number;
  price: number;
  rating: number;
  reviewCount: number;
  description: string;
  images: string[];
  includes: { icon: string; label: string }[];
  colors: string[];
  customizations: string[];
  addOns: AddOnService[];
  featured: boolean;
  popular: boolean;
  latest: boolean;
  active: boolean;
}

export type BookingStatus =
  | "Pending Confirmation"
  | "Confirmed"
  | "Preparation in Progress"
  | "Ready for Event"
  | "Completed"
  | "Cancelled";

export interface BookingItem {
  itemId: string;
  name: string;
  code: string;
  image: string;
  price: number;
  quantity: number;
  selectedColor?: string;
  addOns: { id: string; name: string; price: number }[];
}

export interface Booking {
  id: string; // e.g. #TMA1254
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  brideName: string;
  groomName: string;
  eventDate: string; // YYYY-MM-DD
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
  date: string; // YYYY-MM-DD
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
  addresses: CustomerAddress[];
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
  image: string;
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
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: "Super Admin" | "Booking Manager" | "Accountant" | "Catalogue Manager" | "Customer Support";
  active: boolean;
  lastActive: string;
}
