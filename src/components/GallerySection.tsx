"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  X,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  Info,
} from "lucide-react";
import { Lang, UI_COPY } from "@/lib/i18n";
import { GALLERY_CATEGORIES, GalleryItem } from "@/lib/types";

interface GallerySectionProps {
  lang: Lang;
  items: GalleryItem[];
}

export function GallerySection({ lang, items }: GallerySectionProps) {
  const t = UI_COPY[lang].gallery;
  const [activeCat, setActiveCat] = useState<string>("All");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const filtered = useMemo(() => {
    if (activeCat === "All") return items;
    return items.filter((g) => g.category === activeCat);
  }, [items, activeCat]);

  const openLightbox = (idx: number) => {
    setLightboxIdx(idx);
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event_type: "gallery_view" }),
    }).catch(() => {});
  };

  const currentItem = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <section
      id="gallery"
      className="py-24 bg-[#120D0E] text-[#FAF5EC] relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <p className="text-xs uppercase tracking-[0.28em] text-[#D4AF37] font-semibold mb-3">
            {t.eyebrow}
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#FAF5EC] mb-4">
            {t.heading}
          </h2>
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#1B1315] border border-[#D4AF37]/20 text-xs sm:text-sm text-[#FAF5EC]/80">
            <Info className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
            <p>{t.note}</p>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-10 no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveCat("All")}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
              activeCat === "All"
                ? "bg-[#D4AF37] text-[#120D0E] font-semibold"
                : "bg-[#1B1315] text-[#FAF5EC]/75 border border-white/10 hover:border-[#D4AF37]/40"
            }`}
          >
            All ({items.length})
          </button>
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCat(cat)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                activeCat === cat
                  ? "bg-[#D4AF37] text-[#120D0E] font-semibold"
                  : "bg-[#1B1315] text-[#FAF5EC]/75 border border-white/10 hover:border-[#D4AF37]/40"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Gallery Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#D4AF37]/30 bg-[#1B1315]/60 p-14 text-center">
            <Camera className="w-10 h-10 text-[#D4AF37]/60 mx-auto mb-3" />
            <p className="text-base font-serif text-[#FAF5EC] mb-1">
              No verified photographs in &ldquo;{activeCat}&rdquo; yet
            </p>
            <p className="text-xs text-[#FAF5EC]/60 mb-5">
              Restaurant management can upload authentic {activeCat.toLowerCase()} photos from the Admin Gallery Manager.
            </p>
            <Link
              href={`/admin?tab=gallery&category=${encodeURIComponent(activeCat)}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D4AF37] text-[#120D0E] text-xs font-semibold hover:bg-[#E6CA6E] transition-all"
            >
              Upload {activeCat} Photo in Admin →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                onClick={() => openLightbox(idx)}
                className="group relative rounded-3xl overflow-hidden bg-[#1B1315] border border-[#D4AF37]/15 cursor-pointer aspect-[4/3] shadow-xl"
              >
                <img
                  src={item.image_url}
                  alt={item.title_en}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#120D0E] via-[#120D0E]/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

                {/* Authenticity badge */}
                <div className="absolute top-3 left-3">
                  {item.is_verified_authentic ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-emerald-950/85 text-emerald-300 border border-emerald-400/40 backdrop-blur-md">
                      <ShieldCheck className="w-3 h-3" />
                      {t.verifiedBadge}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-[#120D0E]/80 text-[#D4AF37] border border-[#D4AF37]/30 backdrop-blur-md">
                      <Sparkles className="w-3 h-3" />
                      {t.conceptBadge}
                    </span>
                  )}
                </div>

                <div className="absolute bottom-0 inset-x-0 p-5">
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#D4AF37] font-semibold">
                    {item.category}
                  </span>
                  <h3 className="font-serif text-xl font-semibold text-[#FAF5EC] mt-1">
                    {lang === "te" && item.title_te ? item.title_te : item.title_en}
                  </h3>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Cinematic Lightbox */}
      <AnimatePresence>
        {currentItem && lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close Lightbox"
              className="absolute top-6 right-6 w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-[#5B121F] transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {filtered.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx(
                      (lightboxIdx - 1 + filtered.length) % filtered.length
                    );
                  }}
                  aria-label="Previous image"
                  className="absolute left-4 sm:left-8 w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-[#D4AF37] hover:text-[#120D0E] transition cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((lightboxIdx + 1) % filtered.length);
                  }}
                  aria-label="Next image"
                  className="absolute right-4 sm:right-8 w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-[#D4AF37] hover:text-[#120D0E] transition cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            <motion.div
              key={currentItem.id}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-4xl w-full"
            >
              <img
                src={currentItem.image_url}
                alt={currentItem.title_en}
                className="w-full max-h-[75vh] object-contain rounded-2xl shadow-2xl"
              />
              <div className="mt-4 text-center">
                <p className="text-xs uppercase tracking-[0.22em] text-[#D4AF37]">
                  {currentItem.category}
                </p>
                <h3 className="font-serif text-2xl text-[#FAF5EC] mt-1">
                  {lang === "te" && currentItem.title_te
                    ? currentItem.title_te
                    : currentItem.title_en}
                </h3>
                {currentItem.description_en && (
                  <p className="text-sm text-[#FAF5EC]/70 mt-1 max-w-2xl mx-auto">
                    {currentItem.description_en}
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
