import fs from "fs";
import path from "path";
import {
  INITIAL_BANNERS,
  INITIAL_BOOKINGS,
  INITIAL_CALENDAR_BLOCKS,
  INITIAL_CATEGORIES,
  INITIAL_COUPONS,
  INITIAL_CUSTOMER,
  INITIAL_CUSTOMERS_LIST,
  INITIAL_GALLERY,
  INITIAL_ITEMS,
  INITIAL_LOGIN_LOGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_QUOTES,
  INITIAL_SETTINGS,
  INITIAL_STAFF,
} from "./seed";
import {
  BannerSlide,
  Booking,
  CalendarBlock,
  CatalogItem,
  Category,
  Coupon,
  CustomerLoginLog,
  CustomerProfile,
  CustomQuoteRequest,
  GalleryItem,
  NotificationItem,
  StaffMember,
  WebsiteSettings,
} from "./types";

export interface DatabaseState {
  categories: Category[];
  items: CatalogItem[];
  bookings: Booking[];
  quotes: CustomQuoteRequest[];
  coupons: Coupon[];
  gallery: GalleryItem[];
  calendarBlocks: CalendarBlock[];
  customer: CustomerProfile;
  customersList: CustomerProfile[];
  loginLogs: CustomerLoginLog[];
  notifications: NotificationItem[];
  banners: BannerSlide[];
  settings: WebsiteSettings;
  staff: StaffMember[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "tirumala-db.json");

function getInitialState(): DatabaseState {
  return {
    categories: INITIAL_CATEGORIES,
    items: INITIAL_ITEMS,
    bookings: INITIAL_BOOKINGS,
    quotes: INITIAL_QUOTES,
    coupons: INITIAL_COUPONS,
    gallery: INITIAL_GALLERY,
    calendarBlocks: INITIAL_CALENDAR_BLOCKS,
    customer: INITIAL_CUSTOMER,
    customersList: INITIAL_CUSTOMERS_LIST,
    loginLogs: INITIAL_LOGIN_LOGS,
    notifications: INITIAL_NOTIFICATIONS,
    banners: INITIAL_BANNERS,
    settings: INITIAL_SETTINGS,
    staff: INITIAL_STAFF,
  };
}

export function readDb(): DatabaseState {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      const initial = getInitialState();
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf-8");
      return initial;
    }
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<DatabaseState>;
    const initial = getInitialState();
    return {
      ...initial,
      ...parsed,
      customersList: parsed.customersList ?? initial.customersList,
      loginLogs: parsed.loginLogs ?? initial.loginLogs,
    };
  } catch {
    return getInitialState();
  }
}

export function writeDb(state: DatabaseState): DatabaseState {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), "utf-8");
  } catch {
    // Fallback if filesystem is read-only
  }
  return state;
}

export function updateDb(updater: (state: DatabaseState) => DatabaseState): DatabaseState {
  const current = readDb();
  const next = updater(current);
  return writeDb(next);
}
