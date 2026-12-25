"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  UtensilsCrossed,
  Image as ImageIcon,
  Building2,
  Star,
  Inbox,
  Palette,
  LogOut,
  ExternalLink,
  Plus,
  Trash2,
  Upload,
  CheckCircle2,
  Edit3,
  Eye,
  Menu as MenuIcon,
  X,
  ShoppingBag,
  Truck,
  QrCode,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import {
  MENU_CATEGORIES,
  GALLERY_CATEGORIES,
  MenuItem,
  GalleryItem,
  EnquiryItem,
  OrderItem,
  OrderCartItem,
  SiteSettings,
} from "@/lib/types";

type TabId =
  | "overview"
  | "orders"
  | "menu"
  | "gallery"
  | "info"
  | "reviews"
  | "enquiries"
  | "customise";

interface AnalyticsData {
  totals: {
    visitors: number;
    menuViews: number;
    galleryViews: number;
    enquiries: number;
  };
  popularDishes: Array<{
    id: number;
    name_en: string;
    category: string;
    clicks: number;
  }>;
  dailyTrend: Array<{
    day: string;
    visitors: number;
    menu_views: number;
    gallery_views: number;
  }>;
}

export function AdminDashboard({ username }: { username: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings>({});
  const [toast, setToast] = useState<string>("");

  // Menu form state
  const [editingDish, setEditingDish] = useState<MenuItem | null>(null);
  const [dishForm, setDishForm] = useState({
    name_en: "",
    name_te: "",
    category: MENU_CATEGORIES[0] as string,
    description_en: "",
    description_te: "",
    price_label: "₹ — (Confirm Price)",
    is_veg: false,
    is_popular: false,
    is_available: true,
    image_url: "",
  });

  // Gallery form state
  const [galleryForm, setGalleryForm] = useState({
    title_en: "",
    title_te: "",
    category: GALLERY_CATEGORIES[0] as string,
    description_en: "",
    image_url: "",
    is_verified_authentic: true,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const tParam = params.get("tab") as TabId | null;
    const catParam = params.get("category");
    if (
      tParam &&
      [
        "overview",
        "orders",
        "menu",
        "gallery",
        "info",
        "reviews",
        "enquiries",
        "customise",
      ].includes(tParam)
    ) {
      setTab(tParam);
    }
    if (catParam && (GALLERY_CATEGORIES as readonly string[]).includes(catParam)) {
      setGalleryForm((prev) => ({ ...prev, category: catParam }));
    }
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  const loadAll = useCallback(async () => {
    try {
      const [aRes, mRes, gRes, eRes, oRes, sRes] = await Promise.all([
        fetch("/api/analytics"),
        fetch("/api/menu"),
        fetch("/api/gallery"),
        fetch("/api/enquiries"),
        fetch("/api/orders"),
        fetch("/api/settings"),
      ]);
      if (aRes.ok) setAnalytics((await aRes.json()) as AnalyticsData);
      if (mRes.ok) setMenuItems(((await mRes.json()) as { items: MenuItem[] }).items);
      if (gRes.ok)
        setGalleryItems(((await gRes.json()) as { items: GalleryItem[] }).items);
      if (eRes.ok)
        setEnquiries(((await eRes.json()) as { items: EnquiryItem[] }).items);
      if (oRes.ok)
        setOrders(((await oRes.json()) as { items: OrderItem[] }).items);
      if (sRes.ok)
        setSettings(((await sRes.json()) as { settings: SiteSettings }).settings);
    } catch {
      // handled gracefully
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  };

  const uploadFile = async (file: File): Promise<string | null> => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (!res.ok) {
      showToast("Upload failed. Use JPG/PNG/WebP under 8MB.");
      return null;
    }
    const data = (await res.json()) as { url: string };
    return data.url;
  };

  // Menu Actions
  const saveDish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingDish) {
      const res = await fetch(`/api/menu/${editingDish.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dishForm),
      });
      if (res.ok) {
        showToast("Dish updated.");
        setEditingDish(null);
        setDishForm({
          name_en: "",
          name_te: "",
          category: MENU_CATEGORIES[0],
          description_en: "",
          description_te: "",
          price_label: "₹ — (Confirm Price)",
          is_veg: false,
          is_popular: false,
          is_available: true,
          image_url: "",
        });
        loadAll();
      }
    } else {
      const res = await fetch("/api/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dishForm),
      });
      if (res.ok) {
        showToast("New dish added to menu.");
        setDishForm({
          name_en: "",
          name_te: "",
          category: MENU_CATEGORIES[0],
          description_en: "",
          description_te: "",
          price_label: "₹ — (Confirm Price)",
          is_veg: false,
          is_popular: false,
          is_available: true,
          image_url: "",
        });
        loadAll();
      }
    }
  };

  const toggleDishAvailability = async (item: MenuItem) => {
    await fetch(`/api/menu/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_available: item.is_available ? 0 : 1 }),
    });
    loadAll();
    showToast(`Marked ${item.name_en} as ${item.is_available ? "Unavailable" : "Available"}.`);
  };

  const deleteDish = async (id: number) => {
    await fetch(`/api/menu/${id}`, { method: "DELETE" });
    loadAll();
    showToast("Dish removed.");
  };

  // Gallery Actions
  const saveGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryForm.image_url) {
      showToast("Please upload an image first.");
      return;
    }
    const res = await fetch("/api/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(galleryForm),
    });
    if (res.ok) {
      showToast("Photograph added to gallery.");
      setGalleryForm({
        title_en: "",
        title_te: "",
        category: GALLERY_CATEGORIES[0],
        description_en: "",
        image_url: "",
        is_verified_authentic: true,
      });
      loadAll();
    }
  };

  const deleteGallery = async (id: number) => {
    await fetch(`/api/gallery/${id}`, { method: "DELETE" });
    loadAll();
    showToast("Photograph deleted.");
  };

  // Settings Save
  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      showToast("Website settings saved & published.");
      loadAll();
    }
  };

  // Enquiry / Review Actions
  const updateEnquiry = async (
    id: number,
    patch: { status?: string; is_approved_public?: boolean }
  ) => {
    await fetch(`/api/enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    loadAll();
    showToast("Updated.");
  };

  const deleteEnquiry = async (id: number) => {
    await fetch(`/api/enquiries/${id}`, { method: "DELETE" });
    loadAll();
    showToast("Removed.");
  };

  const updateOrderStatus = async (id: number, status: OrderItem["status"]) => {
    await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    loadAll();
    showToast(`Order #HK-${1000 + id} marked ${status.replace(/_/g, " ")}.`);
  };

  const deleteOrder = async (id: number) => {
    await fetch(`/api/orders/${id}`, { method: "DELETE" });
    loadAll();
    showToast("Order removed.");
  };

  const pendingOrderCount = orders.filter(
    (o) => o.status === "pending_confirmation"
  ).length;

  const navItems: Array<{
    id: TabId;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: "orders",
      label: "Orders & Delivery",
      icon: <ShoppingBag className="w-4 h-4" />,
      badge: pendingOrderCount > 0 ? pendingOrderCount : undefined,
    },
    { id: "menu", label: "Menu Management", icon: <UtensilsCrossed className="w-4 h-4" /> },
    { id: "gallery", label: "Gallery Management", icon: <ImageIcon className="w-4 h-4" /> },
    { id: "info", label: "Restaurant & PhonePe QR", icon: <Building2 className="w-4 h-4" /> },
    { id: "reviews", label: "Reviews Management", icon: <Star className="w-4 h-4" /> },
    { id: "enquiries", label: "Enquiries & Bookings", icon: <Inbox className="w-4 h-4" /> },
    { id: "customise", label: "Website Customisation", icon: <Palette className="w-4 h-4" /> },
  ];

  const feedbackItems = enquiries.filter((e) => e.type === "feedback");
  const generalEnquiries = enquiries.filter((e) => e.type !== "feedback");

  return (
    <div className="min-h-screen bg-[#0D090A] text-[#FAF5EC] flex">
      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-[#140E10] border-r border-[#D4AF37]/15 flex flex-col justify-between transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <BrandLogo variant="light" compact />
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-[#FAF5EC]/70 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-4 space-y-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all cursor-pointer ${
                  tab === item.id
                    ? "bg-[#5B121F] text-[#FAF5EC] border border-[#D4AF37]/40 shadow-lg"
                    : "text-[#FAF5EC]/70 hover:bg-white/5 hover:text-[#FAF5EC]"
                }`}
              >
                <span className={tab === item.id ? "text-[#D4AF37]" : ""}>
                  {item.icon}
                </span>
                <span className="flex-1 text-left">{item.label}</span>
                {item.badge !== undefined && (
                  <span className="px-2 py-0.5 rounded-full bg-[#D4AF37] text-[#120D0E] text-[10px] font-bold">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            href="/"
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/5 text-xs text-[#D4AF37] hover:bg-white/10 transition"
          >
            <span>View Live Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs text-rose-300 hover:bg-rose-950/40 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out ({username})</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-16 border-b border-white/10 bg-[#120D0E]/90 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-white/5"
            >
              <MenuIcon className="w-5 h-5" />
            </button>
            <h1 className="font-serif text-xl sm:text-2xl font-semibold text-[#FAF5EC]">
              {navItems.find((n) => n.id === tab)?.label}
            </h1>
          </div>

          {toast && (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-950/90 border border-emerald-400/40 text-emerald-300 text-xs">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{toast}</span>
            </div>
          )}
        </header>

        <main className="p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-8">
          {/* A. OVERVIEW */}
          {tab === "overview" && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  {
                    label: "Website Visitors",
                    value: analytics?.totals.visitors ?? 0,
                    sub: "Real tracked page views",
                  },
                  {
                    label: "Menu Views",
                    value: analytics?.totals.menuViews ?? 0,
                    sub: "Digital menu impressions",
                  },
                  {
                    label: "Gallery Views",
                    value: analytics?.totals.galleryViews ?? 0,
                    sub: "Lightbox interactions",
                  },
                  {
                    label: "Total Enquiries",
                    value: analytics?.totals.enquiries ?? 0,
                    sub: "Bookings, enquiries & feedback",
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-3xl bg-[#161012]/90 border border-[#D4AF37]/20 p-6 shadow-xl"
                  >
                    <p className="text-xs uppercase tracking-wider text-[#D4AF37]">
                      {stat.label}
                    </p>
                    <p className="font-serif text-4xl font-bold mt-2 text-[#FAF5EC]">
                      {stat.value}
                    </p>
                    <p className="text-xs text-[#FAF5EC]/55 mt-1">{stat.sub}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 7-Day Activity Chart */}
                <div className="rounded-3xl bg-[#161012] border border-white/10 p-6">
                  <h3 className="font-serif text-xl font-semibold mb-4">
                    Recent Traffic Trend (Last 7 Days)
                  </h3>
                  {!analytics?.dailyTrend.length ? (
                    <p className="text-sm text-[#FAF5EC]/60 py-10 text-center">
                      No traffic recorded yet. Visit the public site to generate real analytics.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {analytics.dailyTrend.map((d) => {
                        const max = Math.max(
                          ...analytics.dailyTrend.map((x) => x.visitors || 1)
                        );
                        const pct = Math.min(100, Math.round((d.visitors / max) * 100));
                        return (
                          <div key={d.day} className="space-y-1">
                            <div className="flex justify-between text-xs text-[#FAF5EC]/75">
                              <span>{d.day}</span>
                              <span>
                                {d.visitors} visits • {d.menu_views} menu views
                              </span>
                            </div>
                            <div className="h-2.5 rounded-full bg-white/5 overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-[#5B121F] to-[#D4AF37] rounded-full"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Popular Menu Items */}
                <div className="rounded-3xl bg-[#161012] border border-white/10 p-6">
                  <h3 className="font-serif text-xl font-semibold mb-4">
                    Popular &amp; Most Viewed Dishes
                  </h3>
                  <div className="space-y-3">
                    {(analytics?.popularDishes || []).map((dish) => (
                      <div
                        key={dish.id}
                        className="flex items-center justify-between p-3 rounded-2xl bg-[#100B0C] border border-white/5"
                      >
                        <div>
                          <p className="text-sm font-medium text-[#FAF5EC]">
                            {dish.name_en}
                          </p>
                          <p className="text-xs text-[#D4AF37]">{dish.category}</p>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs px-3 py-1 rounded-full bg-[#5B121F]/60 text-[#FAF5EC]">
                          <Eye className="w-3 h-3 text-[#D4AF37]" />
                          {dish.clicks} views
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* B0. ORDERS & DELIVERY MANAGEMENT */}
          {tab === "orders" && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="rounded-3xl bg-[#161012] border border-white/10 p-12 text-center text-sm text-[#FAF5EC]/60">
                  No customer orders placed yet. Orders from the Digital Menu Cart will appear here for confirmation and delivery.
                </div>
              ) : (
                orders.map((ord) => {
                  let parsedItems: OrderCartItem[] = [];
                  try {
                    parsedItems = JSON.parse(ord.items_json) as OrderCartItem[];
                  } catch {
                    parsedItems = [];
                  }

                  return (
                    <div
                      key={ord.id}
                      className="rounded-3xl bg-[#161012] border border-[#D4AF37]/20 p-6 space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-serif text-xl font-bold text-[#D4AF37]">
                            #HK-{1000 + ord.id}
                          </span>
                          <span className="text-xs px-2.5 py-1 rounded-full bg-[#5B121F] text-[#FAF5EC] uppercase font-semibold">
                            {ord.order_type}
                          </span>
                          <span
                            className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                              ord.status === "delivered"
                                ? "bg-emerald-950 text-emerald-300 border border-emerald-500/30"
                                : ord.status === "cancelled"
                                ? "bg-rose-950 text-rose-300 border border-rose-500/30"
                                : "bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/30"
                            }`}
                          >
                            {ord.status.replace(/_/g, " ").toUpperCase()}
                          </span>
                        </div>
                        <span className="text-xs text-[#FAF5EC]/55">
                          {ord.created_at}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div className="space-y-1">
                          <p className="font-semibold text-[#FAF5EC]">
                            {ord.customer_name} •{" "}
                            <span className="text-[#D4AF37]">{ord.phone}</span>
                          </p>
                          <p className="text-xs text-[#FAF5EC]/75">
                            Address: {ord.address || "Self Pickup"}
                            {ord.landmark ? ` (Landmark: ${ord.landmark})` : ""}
                          </p>
                          {ord.notes && (
                            <p className="text-xs text-[#FAF5EC]/60 italic">
                              Notes: {ord.notes}
                            </p>
                          )}
                          <p className="text-xs text-[#D4AF37] pt-1">
                            Payment:{" "}
                            {ord.payment_method === "phonepe_qr"
                              ? `PhonePe / UPI QR${
                                  ord.payment_ref ? ` (UTR: ${ord.payment_ref})` : " (No UTR entered)"
                                }`
                              : "Cash on Delivery / Pay at Pickup"}
                          </p>
                        </div>

                        <div className="rounded-2xl bg-[#0D090A] p-4 space-y-1.5 border border-white/5">
                          <p className="text-xs uppercase tracking-wider text-[#D4AF37] font-semibold">
                            Ordered Items ({ord.subtotal_text})
                          </p>
                          {parsedItems.map((it, i) => (
                            <div
                              key={i}
                              className="flex justify-between text-xs text-[#FAF5EC]/85"
                            >
                              <span>
                                {it.quantity} × {it.name_en}
                              </span>
                              <span className="text-[#FAF5EC]/60">
                                {it.price_label}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => updateOrderStatus(ord.id, "confirmed")}
                            className="px-3.5 py-1.5 rounded-full bg-[#5B121F] text-white text-xs font-semibold hover:bg-[#7C1A2C] cursor-pointer"
                          >
                            Confirm Order
                          </button>
                          <button
                            type="button"
                            onClick={() => updateOrderStatus(ord.id, "preparing")}
                            className="px-3.5 py-1.5 rounded-full bg-white/10 text-white text-xs font-semibold hover:bg-white/20 cursor-pointer"
                          >
                            Preparing
                          </button>
                          <button
                            type="button"
                            onClick={() => updateOrderStatus(ord.id, "out_for_delivery")}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#D4AF37] text-[#120D0E] text-xs font-semibold hover:bg-[#E6CA6E] cursor-pointer"
                          >
                            <Truck className="w-3.5 h-3.5" />
                            Out for Delivery
                          </button>
                          <button
                            type="button"
                            onClick={() => updateOrderStatus(ord.id, "delivered")}
                            className="px-3.5 py-1.5 rounded-full bg-emerald-800 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                          >
                            Mark Delivered
                          </button>
                          <button
                            type="button"
                            onClick={() => updateOrderStatus(ord.id, "cancelled")}
                            className="px-3.5 py-1.5 rounded-full bg-rose-950 text-rose-300 text-xs font-semibold hover:bg-rose-900 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteOrder(ord.id)}
                          className="p-2 rounded-lg bg-white/5 hover:bg-rose-950 cursor-pointer"
                          aria-label="Delete order"
                        >
                          <Trash2 className="w-4 h-4 text-rose-400" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* B. MENU MANAGEMENT */}
          {tab === "menu" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <form
                onSubmit={saveDish}
                className="lg:col-span-5 rounded-3xl bg-[#161012] border border-[#D4AF37]/20 p-6 space-y-4 h-fit"
              >
                <h3 className="font-serif text-2xl font-semibold">
                  {editingDish ? `Edit: ${editingDish.name_en}` : "Add New Dish"}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#D4AF37] mb-1">
                      Dish Name (EN) *
                    </label>
                    <input
                      type="text"
                      required
                      value={dishForm.name_en}
                      onChange={(e) =>
                        setDishForm({ ...dishForm, name_en: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D090A] border border-white/10 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#D4AF37] mb-1">
                      Dish Name (Telugu)
                    </label>
                    <input
                      type="text"
                      value={dishForm.name_te}
                      onChange={(e) =>
                        setDishForm({ ...dishForm, name_te: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D090A] border border-white/10 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#D4AF37] mb-1">
                      Category *
                    </label>
                    <select
                      value={dishForm.category}
                      onChange={(e) =>
                        setDishForm({ ...dishForm, category: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D090A] border border-white/10 text-sm"
                    >
                      {MENU_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#D4AF37] mb-1">
                      Price Display
                    </label>
                    <input
                      type="text"
                      value={dishForm.price_label}
                      onChange={(e) =>
                        setDishForm({ ...dishForm, price_label: e.target.value })
                      }
                      placeholder="e.g. ₹280"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D090A] border border-white/10 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#D4AF37] mb-1">
                    Description (EN)
                  </label>
                  <textarea
                    rows={2}
                    value={dishForm.description_en}
                    onChange={(e) =>
                      setDishForm({ ...dishForm, description_en: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D090A] border border-white/10 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#D4AF37] mb-1">
                    Dish Photograph
                  </label>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#5B121F] text-xs font-semibold cursor-pointer hover:bg-[#7C1A2C]">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            const url = await uploadFile(f);
                            if (url) setDishForm({ ...dishForm, image_url: url });
                          }
                        }}
                      />
                    </label>
                    <input
                      type="text"
                      value={dishForm.image_url}
                      onChange={(e) =>
                        setDishForm({ ...dishForm, image_url: e.target.value })
                      }
                      placeholder="/uploads/... or /images/food/..."
                      className="flex-1 px-3 py-2 rounded-xl bg-[#0D090A] border border-white/10 text-xs"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 pt-1 text-xs">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dishForm.is_veg}
                      onChange={(e) =>
                        setDishForm({ ...dishForm, is_veg: e.target.checked })
                      }
                    />
                    <span>Vegetarian</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dishForm.is_popular}
                      onChange={(e) =>
                        setDishForm({ ...dishForm, is_popular: e.target.checked })
                      }
                    />
                    <span>Popular Dish</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dishForm.is_available}
                      onChange={(e) =>
                        setDishForm({ ...dishForm, is_available: e.target.checked })
                      }
                    />
                    <span>Available</span>
                  </label>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#D4AF37] text-[#120D0E] font-semibold text-sm hover:bg-[#E6CA6E] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{editingDish ? "Save Changes" : "Add Dish"}</span>
                  </button>
                  {editingDish && (
                    <button
                      type="button"
                      onClick={() => setEditingDish(null)}
                      className="px-4 py-3 rounded-full bg-white/10 text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              {/* Dish List */}
              <div className="lg:col-span-7 space-y-3">
                {menuItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-[#161012] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.name_en}
                          className="w-16 h-16 rounded-xl object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-[#0D090A] flex items-center justify-center text-[#D4AF37]/50 shrink-0">
                          <UtensilsCrossed className="w-5 h-5" />
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-sm">{item.name_en}</h4>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-[#D4AF37]">
                            {item.category}
                          </span>
                        </div>
                        <p className="text-xs text-[#FAF5EC]/60 mt-0.5">
                          {item.price_label}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleDishAvailability(item)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                          item.is_available
                            ? "bg-emerald-950/70 text-emerald-300 border border-emerald-500/30"
                            : "bg-rose-950/70 text-rose-300 border border-rose-500/30"
                        }`}
                      >
                        {item.is_available ? "Available" : "Unavailable"}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingDish(item);
                          setDishForm({
                            name_en: item.name_en,
                            name_te: item.name_te,
                            category: item.category,
                            description_en: item.description_en,
                            description_te: item.description_te,
                            price_label: item.price_label,
                            is_veg: Boolean(item.is_veg),
                            is_popular: Boolean(item.is_popular),
                            is_available: Boolean(item.is_available),
                            image_url: item.image_url,
                          });
                        }}
                        aria-label="Edit dish"
                        className="p-2 rounded-lg bg-white/5 hover:bg-white/15 cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4 text-[#D4AF37]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteDish(item.id)}
                        aria-label="Delete dish"
                        className="p-2 rounded-lg bg-white/5 hover:bg-rose-950 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 text-rose-400" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* C. GALLERY MANAGEMENT */}
          {tab === "gallery" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <form
                onSubmit={saveGallery}
                className="lg:col-span-4 rounded-3xl bg-[#161012] border border-[#D4AF37]/20 p-6 space-y-4 h-fit"
              >
                <h3 className="font-serif text-2xl font-semibold">
                  Upload Authentic Photo
                </h3>
                <div>
                  <label className="block text-xs text-[#D4AF37] mb-1">
                    Title (EN) *
                  </label>
                  <input
                    type="text"
                    required
                    value={galleryForm.title_en}
                    onChange={(e) =>
                      setGalleryForm({ ...galleryForm, title_en: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D090A] border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#D4AF37] mb-1">
                    Category
                  </label>
                  <select
                    value={galleryForm.category}
                    onChange={(e) =>
                      setGalleryForm({ ...galleryForm, category: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D090A] border border-white/10 text-sm"
                  >
                    {GALLERY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#D4AF37] mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={galleryForm.description_en}
                    onChange={(e) =>
                      setGalleryForm({
                        ...galleryForm,
                        description_en: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D090A] border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B121F] text-xs font-semibold cursor-pointer hover:bg-[#7C1A2C]">
                    <Upload className="w-4 h-4" />
                    <span>Select Image File</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          const url = await uploadFile(f);
                          if (url) setGalleryForm({ ...galleryForm, image_url: url });
                        }
                      }}
                    />
                  </label>
                  {galleryForm.image_url && (
                    <p className="text-xs text-emerald-400 mt-2 truncate">
                      Uploaded: {galleryForm.image_url}
                    </p>
                  )}
                </div>
                <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={galleryForm.is_verified_authentic}
                    onChange={(e) =>
                      setGalleryForm({
                        ...galleryForm,
                        is_verified_authentic: e.target.checked,
                      })
                    }
                  />
                  <span>Mark as Verified Hotel Kamat Photograph</span>
                </label>
                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-[#D4AF37] text-[#120D0E] font-semibold text-sm hover:bg-[#E6CA6E] cursor-pointer"
                >
                  Add to Gallery
                </button>
              </form>

              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {galleryItems.map((g) => (
                  <div
                    key={g.id}
                    className="rounded-2xl bg-[#161012] border border-white/10 overflow-hidden flex flex-col"
                  >
                    <img
                      src={g.image_url}
                      alt={g.title_en}
                      className="w-full h-44 object-cover"
                    />
                    <div className="p-4 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs text-[#D4AF37]">{g.category}</p>
                        <h4 className="font-semibold text-sm">{g.title_en}</h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteGallery(g.id)}
                        className="p-2 rounded-lg bg-white/5 hover:bg-rose-950 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 text-rose-400" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* D. RESTAURANT INFORMATION */}
          {tab === "info" && (
            <form
              onSubmit={saveSettings}
              className="rounded-3xl bg-[#161012] border border-[#D4AF37]/20 p-8 space-y-6 max-w-4xl"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs text-[#D4AF37] mb-1.5">
                    Verified Phone Number
                  </label>
                  <input
                    type="text"
                    value={settings.phone || ""}
                    onChange={(e) =>
                      setSettings({ ...settings, phone: e.target.value })
                    }
                    placeholder="+91 ..."
                    className="w-full px-4 py-3 rounded-xl bg-[#0D090A] border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#D4AF37] mb-1.5">
                    Verified WhatsApp Number
                  </label>
                  <input
                    type="text"
                    value={settings.whatsapp || ""}
                    onChange={(e) =>
                      setSettings({ ...settings, whatsapp: e.target.value })
                    }
                    placeholder="+91 ..."
                    className="w-full px-4 py-3 rounded-xl bg-[#0D090A] border border-white/10 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs text-[#D4AF37] mb-1.5">
                    Opening Hours (EN)
                  </label>
                  <input
                    type="text"
                    value={settings.opening_hours_en || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        opening_hours_en: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 rounded-xl bg-[#0D090A] border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#D4AF37] mb-1.5">
                    Opening Hours (Telugu)
                  </label>
                  <input
                    type="text"
                    value={settings.opening_hours_te || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        opening_hours_te: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 rounded-xl bg-[#0D090A] border border-white/10 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#D4AF37] mb-1.5">
                  Address (EN)
                </label>
                <input
                  type="text"
                  value={settings.address_en || ""}
                  onChange={(e) =>
                    setSettings({ ...settings, address_en: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl bg-[#0D090A] border border-white/10 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-[#D4AF37] mb-1.5">
                  About Restaurant (EN)
                </label>
                <textarea
                  rows={3}
                  value={settings.about_en || ""}
                  onChange={(e) =>
                    setSettings({ ...settings, about_en: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl bg-[#0D090A] border border-white/10 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs text-[#D4AF37] mb-1.5">
                    Instagram URL
                  </label>
                  <input
                    type="url"
                    value={settings.instagram_url || ""}
                    onChange={(e) =>
                      setSettings({ ...settings, instagram_url: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl bg-[#0D090A] border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#D4AF37] mb-1.5">
                    Facebook URL
                  </label>
                  <input
                    type="url"
                    value={settings.facebook_url || ""}
                    onChange={(e) =>
                      setSettings({ ...settings, facebook_url: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl bg-[#0D090A] border border-white/10 text-sm"
                  />
                </div>
              </div>

              {/* PhonePe QR & Payment Setup */}
              <div className="p-6 rounded-2xl bg-[#0D090A] border border-[#5f259f]/50 space-y-4">
                <div className="flex items-center gap-2.5">
                  <QrCode className="w-5 h-5 text-[#D4AF37]" />
                  <h4 className="font-serif text-xl font-semibold text-[#FAF5EC]">
                    PhonePe QR &amp; Table Booking / Order Payments
                  </h4>
                </div>
                <p className="text-xs text-[#FAF5EC]/65">
                  Upload your official Hotel Kamat PhonePe QR image or enter your UPI ID. Customers will see this QR code during Table Booking and Checkout.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#D4AF37] mb-1.5">
                      PhonePe / UPI ID
                    </label>
                    <input
                      type="text"
                      value={settings.phonepe_upi_id || ""}
                      onChange={(e) =>
                        setSettings({ ...settings, phonepe_upi_id: e.target.value })
                      }
                      placeholder="e.g. hotelkamat@ybl"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#161012] border border-white/10 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#D4AF37] mb-1.5">
                      Table Booking Advance Note
                    </label>
                    <input
                      type="text"
                      value={settings.booking_advance_amount || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          booking_advance_amount: e.target.value,
                        })
                      }
                      placeholder="e.g. ₹500 or Optional"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#161012] border border-white/10 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#D4AF37] mb-1.5">
                    Upload PhonePe QR Code Image
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5f259f] text-white text-xs font-semibold cursor-pointer hover:opacity-90">
                      <Upload className="w-4 h-4" />
                      <span>Upload PhonePe QR</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            const url = await uploadFile(f);
                            if (url)
                              setSettings({ ...settings, phonepe_qr_image: url });
                          }
                        }}
                      />
                    </label>
                    <input
                      type="text"
                      value={settings.phonepe_qr_image || ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          phonepe_qr_image: e.target.value,
                        })
                      }
                      placeholder="/uploads/... (or leave blank to auto-generate from UPI ID)"
                      className="flex-1 px-4 py-2.5 rounded-xl bg-[#161012] border border-white/10 text-xs"
                    />
                  </div>
                  {settings.phonepe_qr_image && (
                    <img
                      src={settings.phonepe_qr_image}
                      alt="Uploaded PhonePe QR Preview"
                      className="mt-3 w-28 h-28 object-contain rounded-xl bg-white p-1.5"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs text-[#D4AF37] mb-1.5">
                    Payment Instructions for Guests
                  </label>
                  <input
                    type="text"
                    value={settings.payment_instructions || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        payment_instructions: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#161012] border border-white/10 text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-8 py-3.5 rounded-full bg-[#D4AF37] text-[#120D0E] font-semibold text-sm hover:bg-[#E6CA6E] cursor-pointer"
              >
                Save Restaurant &amp; Payment Information
              </button>
            </form>
          )}

          {/* E. REVIEWS MANAGEMENT */}
          {tab === "reviews" && (
            <div className="space-y-6">
              <div className="rounded-3xl bg-[#161012] border border-[#D4AF37]/25 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#D4AF37]">
                    Verified Google Maps Listing Summary
                  </p>
                  <h3 className="font-serif text-3xl font-semibold mt-1">
                    3.9 / 5.0 • ~16,350 Google Reviews
                  </h3>
                </div>
                <a
                  href={settings.google_reviews_url || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D4AF37] text-[#120D0E] text-xs font-semibold"
                >
                  <span>Open Google Reviews</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="space-y-3">
                <h4 className="font-serif text-xl">Customer Feedback Submissions</h4>
                {feedbackItems.length === 0 ? (
                  <p className="text-sm text-[#FAF5EC]/60">
                    No customer feedback submitted yet.
                  </p>
                ) : (
                  feedbackItems.map((fb) => (
                    <div
                      key={fb.id}
                      className="rounded-2xl bg-[#161012] border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-sm">{fb.name}</span>
                          {fb.rating && (
                            <span className="text-xs text-[#D4AF37]">
                              ★ {fb.rating}/5
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-[#FAF5EC]/80 mt-1">
                          {fb.message}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateEnquiry(fb.id, {
                              is_approved_public: !fb.is_approved_public,
                            })
                          }
                          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                            fb.is_approved_public
                              ? "bg-emerald-950 text-emerald-300 border border-emerald-500/30"
                              : "bg-white/10 text-[#FAF5EC]"
                          }`}
                        >
                          {fb.is_approved_public ? "Published" : "Approve to Site"}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteEnquiry(fb.id)}
                          className="p-2 rounded-lg bg-white/5 hover:bg-rose-950 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4 text-rose-400" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* F. ENQUIRY MANAGEMENT */}
          {tab === "enquiries" && (
            <div className="space-y-4">
              {generalEnquiries.length === 0 ? (
                <div className="rounded-3xl bg-[#161012] border border-white/10 p-12 text-center text-sm text-[#FAF5EC]/60">
                  No enquiries or table booking requests yet.
                </div>
              ) : (
                generalEnquiries.map((eq) => (
                  <div
                    key={eq.id}
                    className="rounded-2xl bg-[#161012] border border-white/10 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm">{eq.name}</span>
                        <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-[#5B121F] text-[#D4AF37]">
                          {eq.type}
                        </span>
                        {eq.type === "booking" && (
                          <span className="text-xs text-[#FAF5EC]/70">
                            • {eq.guests} guests • {eq.preferred_date || "Date TBD"}
                          </span>
                        )}
                      </div>
                      {eq.phone && (
                        <p className="text-xs text-[#D4AF37]">Phone: {eq.phone}</p>
                      )}
                      {eq.type === "booking" && (
                        <p className="text-xs text-emerald-300">
                          Payment:{" "}
                          {eq.payment_method === "phonepe_qr"
                            ? `PhonePe / UPI QR${
                                eq.payment_ref ? ` (UTR: ${eq.payment_ref})` : ""
                              }`
                            : "Pay at Restaurant"}
                        </p>
                      )}
                      <p className="text-sm text-[#FAF5EC]/80">{eq.message}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={eq.status}
                        onChange={(e) =>
                          updateEnquiry(eq.id, { status: e.target.value })
                        }
                        className="px-3 py-1.5 rounded-xl bg-[#0D090A] border border-white/15 text-xs"
                      >
                        <option value="new">New</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="archived">Archived</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => deleteEnquiry(eq.id)}
                        className="p-2 rounded-lg bg-white/5 hover:bg-rose-950 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 text-rose-400" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* G. WEBSITE CUSTOMISATION */}
          {tab === "customise" && (
            <form
              onSubmit={saveSettings}
              className="rounded-3xl bg-[#161012] border border-[#D4AF37]/20 p-8 space-y-6 max-w-4xl"
            >
              <div>
                <label className="block text-xs text-[#D4AF37] mb-2">
                  Hero Background Image
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B121F] text-xs font-semibold cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>Upload Hero Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          const url = await uploadFile(f);
                          if (url) setSettings({ ...settings, hero_image: url });
                        }
                      }}
                    />
                  </label>
                  <input
                    type="text"
                    value={settings.hero_image || ""}
                    onChange={(e) =>
                      setSettings({ ...settings, hero_image: e.target.value })
                    }
                    className="flex-1 px-4 py-2.5 rounded-xl bg-[#0D090A] border border-white/10 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs text-[#D4AF37] mb-1.5">
                    Homepage Tagline (EN)
                  </label>
                  <input
                    type="text"
                    value={settings.hero_tagline_en || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        hero_tagline_en: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 rounded-xl bg-[#0D090A] border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#D4AF37] mb-1.5">
                    Homepage Tagline (Telugu)
                  </label>
                  <input
                    type="text"
                    value={settings.hero_tagline_te || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        hero_tagline_te: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 rounded-xl bg-[#0D090A] border border-white/10 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs text-[#D4AF37] mb-1.5">
                    Hero Intro (EN)
                  </label>
                  <textarea
                    rows={3}
                    value={settings.hero_intro_en || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        hero_intro_en: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 rounded-xl bg-[#0D090A] border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#D4AF37] mb-1.5">
                    Hero Intro (Telugu)
                  </label>
                  <textarea
                    rows={3}
                    value={settings.hero_intro_te || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        hero_intro_te: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 rounded-xl bg-[#0D090A] border border-white/10 text-sm"
                  />
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#0D090A] border border-white/10 space-y-4">
                <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.promo_banner_enabled === "true"}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        promo_banner_enabled: e.target.checked ? "true" : "false",
                      })
                    }
                  />
                  <span>Show Top Promotional / Notice Banner</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={settings.promo_banner_en || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        promo_banner_en: e.target.value,
                      })
                    }
                    placeholder="English banner text"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#161012] border border-white/10 text-xs"
                  />
                  <input
                    type="text"
                    value={settings.promo_banner_te || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        promo_banner_te: e.target.value,
                      })
                    }
                    placeholder="Telugu banner text"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#161012] border border-white/10 text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-8 py-3.5 rounded-full bg-[#D4AF37] text-[#120D0E] font-semibold text-sm hover:bg-[#E6CA6E] cursor-pointer"
              >
                Publish Customisations
              </button>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
