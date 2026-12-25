export const MENU_CATEGORIES = [
  "Chicken Biryani",
  "Mutton Biryani",
  "Vegetarian Food",
  "Chicken Starters",
  "Seafood",
  "Indian Curries",
  "Chinese Food",
  "Rice and Noodles",
  "Indian Breads",
  "Beverages",
  "Desserts",
] as const;

export type MenuCategory = (typeof MENU_CATEGORIES)[number];

export const GALLERY_CATEGORIES = [
  "Restaurant Exterior",
  "Restaurant Entrance",
  "Dining Area",
  "Rooftop / Outdoor",
  "Biryani",
  "Chicken Starters",
  "Seafood",
  "Atmosphere",
] as const;

export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];

export interface MenuItem {
  id: number;
  name_en: string;
  name_te: string;
  category: string;
  description_en: string;
  description_te: string;
  price_label: string;
  is_veg: number;
  is_popular: number;
  is_available: number;
  image_url: string;
  image_verified: number;
  sort_order: number;
  created_at: string;
}

export interface GalleryItem {
  id: number;
  title_en: string;
  title_te: string;
  category: string;
  description_en: string;
  image_url: string;
  is_verified_authentic: number;
  created_at: string;
}

export interface EnquiryItem {
  id: number;
  name: string;
  phone: string;
  email: string;
  type: "enquiry" | "booking" | "feedback";
  guests: number;
  preferred_date: string;
  message: string;
  rating: number | null;
  payment_method: string;
  payment_ref: string;
  status: "new" | "reviewed" | "confirmed" | "archived";
  is_approved_public: number;
  created_at: string;
}

export interface OrderCartItem {
  id: number;
  name_en: string;
  price_label: string;
  quantity: number;
}

export interface OrderItem {
  id: number;
  customer_name: string;
  phone: string;
  address: string;
  landmark: string;
  order_type: "delivery" | "pickup";
  items_json: string;
  subtotal_text: string;
  payment_method: "cod" | "phonepe_qr";
  payment_ref: string;
  notes: string;
  status:
    | "pending_confirmation"
    | "confirmed"
    | "preparing"
    | "out_for_delivery"
    | "delivered"
    | "cancelled";
  created_at: string;
}

export type SiteSettings = Record<string, string>;
