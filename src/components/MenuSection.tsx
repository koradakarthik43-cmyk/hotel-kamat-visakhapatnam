"use client";

import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Sparkles,
  QrCode,
  X,
  Utensils,
  Leaf,
  CheckCircle2,
  AlertCircle,
  Plus,
  Minus,
  ShoppingBag,
} from "lucide-react";
import QRCode from "qrcode";
import { Lang, UI_COPY } from "@/lib/i18n";
import { MENU_CATEGORIES, MenuItem } from "@/lib/types";
import { useCart } from "./CartContext";

interface MenuSectionProps {
  lang: Lang;
  items: MenuItem[];
}

export function MenuSection({ lang, items }: MenuSectionProps) {
  const t = UI_COPY[lang].menu;
  const { entries, addItem, updateQty, setIsOpen } = useCart();
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [popularOnly, setPopularOnly] = useState(false);
  const [vegOnly, setVegOnly] = useState(false);
  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    if (qrOpen && typeof window !== "undefined") {
      const targetUrl = `${window.location.origin}/#menu`;
      QRCode.toDataURL(targetUrl, {
        width: 260,
        margin: 2,
        color: { dark: "#1F1718", light: "#FAF5EC" },
      })
        .then(setQrDataUrl)
        .catch(() => {});
    }
  }, [qrOpen]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (activeCategory !== "All" && item.category !== activeCategory) {
        return false;
      }
      if (popularOnly && !item.is_popular) return false;
      if (vegOnly && !item.is_veg) return false;
      if (q) {
        const hay = `${item.name_en} ${item.name_te} ${item.description_en} ${item.description_te} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, activeCategory, search, popularOnly, vegOnly]);

  const handleDishClick = (dish: MenuItem) => {
    setSelectedDish(dish);
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event_type: "dish_click", target_id: String(dish.id) }),
    }).catch(() => {});
  };

  return (
    <section
      id="menu"
      className="py-24 bg-[#FAF5EC] text-[#1F1718] relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-[#5B121F] font-semibold mb-3">
              {t.eyebrow}
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1F1718]">
              {t.heading}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setQrOpen(true)}
            className="inline-flex items-center gap-2 self-start md:self-auto px-5 py-2.5 rounded-full bg-[#120D0E] text-[#D4AF37] border border-[#D4AF37]/40 hover:bg-[#5B121F] hover:text-[#FAF5EC] transition-all text-sm font-medium shadow-lg cursor-pointer"
          >
            <QrCode className="w-4 h-4" />
            <span>{t.qrButton}</span>
          </button>
        </div>

        {/* Preliminary Notice */}
        <div className="mb-8 p-4 rounded-2xl bg-[#F2E8D7] border border-[#5B121F]/15 flex items-start gap-3 text-sm text-[#4A3B3D]">
          <AlertCircle className="w-5 h-5 text-[#5B121F] shrink-0 mt-0.5" />
          <p>{t.preliminaryNote}</p>
        </div>

        {/* Search & Quick Filters */}
        <div className="flex flex-col lg:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#5C4E50] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label="Search digital menu"
              className="w-full pl-11 pr-4 py-3.5 rounded-full bg-white border border-[#5B121F]/15 text-sm text-[#1F1718] placeholder:text-[#8A7B7D] focus:outline-none focus:border-[#5B121F] shadow-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setPopularOnly(!popularOnly)}
              className={`inline-flex items-center gap-2 px-4 py-3 rounded-full text-sm font-medium border transition-all cursor-pointer ${
                popularOnly
                  ? "bg-[#5B121F] text-[#FAF5EC] border-[#5B121F] shadow-md"
                  : "bg-white text-[#1F1718] border-[#5B121F]/15 hover:border-[#5B121F]/40"
              }`}
            >
              <Sparkles className="w-4 h-4 text-[#D4AF37]" />
              <span>{t.popularOnly}</span>
            </button>

            <button
              type="button"
              onClick={() => setVegOnly(!vegOnly)}
              className={`inline-flex items-center gap-2 px-4 py-3 rounded-full text-sm font-medium border transition-all cursor-pointer ${
                vegOnly
                  ? "bg-emerald-800 text-white border-emerald-800 shadow-md"
                  : "bg-white text-[#1F1718] border-[#5B121F]/15 hover:border-emerald-700/40"
              }`}
            >
              <Leaf className="w-4 h-4 text-emerald-500" />
              <span>{t.vegOnly}</span>
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-10 no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveCategory("All")}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
              activeCategory === "All"
                ? "bg-[#120D0E] text-[#D4AF37] shadow-md"
                : "bg-white/80 text-[#4A3B3D] border border-[#5B121F]/10 hover:bg-[#F2E8D7]"
            }`}
          >
            {t.allCategories}
          </button>
          {MENU_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                activeCategory === cat
                  ? "bg-[#120D0E] text-[#D4AF37] shadow-md"
                  : "bg-white/80 text-[#4A3B3D] border border-[#5B121F]/10 hover:bg-[#F2E8D7]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 bg-white/60 rounded-3xl border border-[#5B121F]/10">
            <Utensils className="w-10 h-10 text-[#5B121F]/40 mx-auto mb-3" />
            <p className="text-[#5C4E50]">{t.noResults}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((item) => {
              const name = lang === "te" && item.name_te ? item.name_te : item.name_en;
              const desc =
                lang === "te" && item.description_te
                  ? item.description_te
                  : item.description_en;

              return (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.35 }}
                  onClick={() => handleDishClick(item)}
                  className={`group rounded-3xl bg-white border border-[#5B121F]/10 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col ${
                    !item.is_available ? "opacity-65" : ""
                  }`}
                >
                  <div className="relative h-52 bg-[#1B1315] overflow-hidden">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name_en}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-[#D4AF37]/60 bg-gradient-to-br from-[#1B1315] to-[#3B0D16]">
                        <Utensils className="w-10 h-10 mb-2" />
                        <span className="text-[11px] uppercase tracking-widest">
                          {item.category}
                        </span>
                      </div>
                    )}

                    {/* Top badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md ${
                          item.is_veg
                            ? "bg-emerald-950/80 text-emerald-300 border border-emerald-400/40"
                            : "bg-rose-950/80 text-rose-200 border border-rose-400/40"
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            item.is_veg ? "bg-emerald-400" : "bg-rose-400"
                          }`}
                        />
                        {item.is_veg ? "Veg" : "Non-Veg"}
                      </span>

                      {item.is_popular === 1 && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#120D0E]/85 text-[#D4AF37] border border-[#D4AF37]/40">
                          <Sparkles className="w-3 h-3" />
                          Popular
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="text-[11px] uppercase tracking-[0.18em] text-[#5B121F] font-semibold">
                          {item.category}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                            item.is_available ? "text-emerald-700" : "text-rose-700"
                          }`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          {item.is_available ? t.available : t.unavailable}
                        </span>
                      </div>

                      <h3 className="font-serif text-2xl font-semibold text-[#1F1718] mb-2 group-hover:text-[#5B121F] transition-colors">
                        {name}
                      </h3>

                      <p className="text-sm text-[#5C4E50] leading-relaxed line-clamp-3">
                        {desc}
                      </p>
                    </div>

                    <div
                      className="mt-5 pt-4 border-t border-[#5B121F]/10 flex items-center justify-between gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="text-sm font-semibold text-[#5B121F]">
                        {item.price_label}
                      </span>

                      {item.is_available ? (
                        (() => {
                          const inCart = entries.find((e) => e.item.id === item.id);
                          if (inCart) {
                            return (
                              <div className="inline-flex items-center gap-2 rounded-full bg-[#120D0E] text-[#FAF5EC] px-2.5 py-1">
                                <button
                                  type="button"
                                  onClick={() => updateQty(item.id, -1)}
                                  aria-label="Decrease quantity"
                                  className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#5B121F] cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="text-xs font-semibold w-4 text-center">
                                  {inCart.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQty(item.id, 1)}
                                  aria-label="Increase quantity"
                                  className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#5B121F] cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            );
                          }
                          return (
                            <button
                              type="button"
                              onClick={() => addItem(item)}
                              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#5B121F] text-[#FAF5EC] text-xs font-semibold hover:bg-[#7C1A2C] transition cursor-pointer shadow-sm"
                            >
                              <Plus className="w-3.5 h-3.5 text-[#D4AF37]" />
                              <span>Add</span>
                            </button>
                          );
                        })()
                      ) : (
                        <span className="text-xs text-rose-700 font-medium">
                          {t.unavailable}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Dish Spotlight Modal */}
      <AnimatePresence>
        {selectedDish && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedDish(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#FAF5EC] text-[#1F1718] rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-[#D4AF37]/30"
            >
              <div className="relative h-64 bg-[#1B1315]">
                {selectedDish.image_url ? (
                  <img
                    src={selectedDish.image_url}
                    alt={selectedDish.name_en}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#D4AF37]">
                    <Utensils className="w-12 h-12" />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedDish(null)}
                  aria-label="Close Dish Spotlight"
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-[#5B121F] transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-7">
                <div className="flex items-center justify-between text-xs uppercase tracking-widest text-[#5B121F] font-semibold mb-2">
                  <span>{selectedDish.category}</span>
                  <span>{selectedDish.is_veg ? "Vegetarian" : "Non-Vegetarian"}</span>
                </div>
                <h3 className="font-serif text-3xl font-semibold mb-1">
                  {selectedDish.name_en}
                </h3>
                {selectedDish.name_te && (
                  <p className="text-sm text-[#5B121F] mb-4">{selectedDish.name_te}</p>
                )}
                <p className="text-sm text-[#4A3B3D] leading-relaxed mb-6">
                  {lang === "te" && selectedDish.description_te
                    ? selectedDish.description_te
                    : selectedDish.description_en}
                </p>
                <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#5B121F]/10">
                  <span className="text-base font-bold text-[#5B121F]">
                    {selectedDish.price_label}
                  </span>
                  {selectedDish.is_available ? (
                    <button
                      type="button"
                      onClick={() => {
                        addItem(selectedDish);
                        setSelectedDish(null);
                        setIsOpen(true);
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#5B121F] text-[#FAF5EC] text-xs font-semibold hover:bg-[#7C1A2C] cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>Add &amp; Open Cart</span>
                    </button>
                  ) : (
                    <span className="text-xs px-3 py-1 rounded-full bg-[#F2E8D7] text-[#4A3B3D]">
                      {t.unavailable}
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* QR Code Modal */}
      <AnimatePresence>
        {qrOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQrOpen(false)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#FAF5EC] text-[#1F1718] rounded-3xl max-w-sm w-full p-8 text-center shadow-2xl border border-[#D4AF37]/40 relative"
            >
              <button
                type="button"
                onClick={() => setQrOpen(false)}
                aria-label="Close QR Modal"
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#1F1718]/10 flex items-center justify-center hover:bg-[#5B121F] hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <h3 className="font-serif text-2xl font-semibold mb-2">{t.qrTitle}</h3>
              <p className="text-xs text-[#5C4E50] mb-5">{t.qrDesc}</p>
              {qrDataUrl && (
                <div className="inline-block p-3 bg-white rounded-2xl shadow-md border border-[#5B121F]/15">
                  <img
                    src={qrDataUrl}
                    alt="Hotel Kamat Digital Menu QR Code"
                    className="w-52 h-52"
                  />
                </div>
              )}
              <p className="mt-4 text-xs font-semibold tracking-widest uppercase text-[#5B121F]">
                Hotel Kamat • Visakhapatnam
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
