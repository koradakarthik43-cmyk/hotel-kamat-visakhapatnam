"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  MapPin,
  UtensilsCrossed,
  Sparkles,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { Navbar } from "./Navbar";
import { BrandLogo } from "./BrandLogo";
import { MenuSection } from "./MenuSection";
import { GallerySection } from "./GallerySection";
import { ReviewsAndContact } from "./ReviewsAndContact";
import { CartProvider, useCart } from "./CartContext";
import { CartDrawer } from "./CartDrawer";
import { Lang, UI_COPY } from "@/lib/i18n";
import type { MenuItem, GalleryItem, SiteSettings } from "@/lib/types";

interface ApprovedReview {
  id: number;
  name: string;
  message: string;
  rating: number | null;
  created_at: string;
}

interface HomeClientProps {
  menuItems: MenuItem[];
  galleryItems: GalleryItem[];
  settings: SiteSettings;
  approvedReviews: ApprovedReview[];
}

export function HomeClient(props: HomeClientProps) {
  return (
    <CartProvider>
      <HomeContent {...props} />
    </CartProvider>
  );
}

function HomeContent({
  menuItems,
  galleryItems,
  settings,
  approvedReviews,
}: HomeClientProps) {
  const [lang, setLang] = useState<Lang>("en");
  const [showSplash, setShowSplash] = useState(true);
  const { totalCount, setIsOpen } = useCart();

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 850);
    // Record real page view analytics
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event_type: "page_view" }),
    }).catch(() => {});
    return () => clearTimeout(timer);
  }, []);

  // Record menu view when scrolling to #menu
  useEffect(() => {
    const menuEl = document.getElementById("menu");
    if (!menuEl) return;
    let tracked = false;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !tracked) {
          tracked = true;
          fetch("/api/analytics", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ event_type: "menu_view" }),
          }).catch(() => {});
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(menuEl);
    return () => obs.disconnect();
  }, []);

  const tHero = UI_COPY[lang].hero;
  const tAbout = UI_COPY[lang].about;
  const tSpec = UI_COPY[lang].specialities;

  const heroTitle =
    lang === "te"
      ? settings.hero_title_te || "హోటల్ కామత్"
      : settings.hero_title_en || "HOTEL KAMAT";
  const heroTaglineEn =
    settings.hero_tagline_en || "A Taste Worth Remembering.";
  const heroTaglineTe =
    settings.hero_tagline_te || "ప్రతి రుచిలో ఒక ప్రత్యేక అనుభూతి.";
  const heroIntro =
    lang === "te" ? settings.hero_intro_te : settings.hero_intro_en;
  const aboutText = lang === "te" ? settings.about_te : settings.about_en;
  const verifiedWhatsapp = (settings.whatsapp || "").trim();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF5EC]">
      {/* Branded Preloader */}
      <AnimatePresence>
        {showSplash && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 z-[100] bg-[#120D0E] flex flex-col items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="text-center"
            >
              <BrandLogo variant="light" />
              <div className="mt-4 w-36 h-[1px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent mx-auto" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Navbar
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === "en" ? "te" : "en"))}
        settings={settings}
      />

      {/* 1. FULL-SCREEN HERO SECTION */}
      <section
        id="home"
        className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#120D0E] text-[#FAF5EC] pt-24 pb-16"
      >
        {/* Background Cinematic Image */}
        <motion.div
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.8, ease: "easeOut" }}
          className="absolute inset-0"
        >
          <img
            src={settings.hero_image || "/images/food/hero-feast.jpg"}
            alt="Hotel Kamat Culinary Spread"
            className="w-full h-full object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#120D0E]/80 via-[#120D0E]/55 to-[#120D0E]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#5B121F]/40 via-transparent to-[#120D0E]/70" />
        </motion.div>

        {/* Subtle Floating Decorative Accents */}
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="hidden md:block absolute top-36 right-16 w-24 h-24 rounded-full border border-[#D4AF37]/20 pointer-events-none"
        />
        <motion.div
          animate={{ y: [0, 12, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="hidden md:block absolute bottom-28 left-16 w-16 h-16 rounded-full border border-[#D4AF37]/15 pointer-events-none"
        />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#120D0E]/75 border border-[#D4AF37]/40 text-[#D4AF37] text-xs uppercase tracking-[0.26em] font-medium mb-6 backdrop-blur-md">
              <MapPin className="w-3.5 h-3.5" />
              {tHero.locationBadge}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25 }}
            className="font-serif text-5xl sm:text-7xl lg:text-8xl font-semibold tracking-[0.06em] text-[#FAF5EC] drop-shadow-2xl"
          >
            {heroTitle}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.35 }}
            className="font-serif italic text-2xl sm:text-3xl text-[#D4AF37] mt-4"
          >
            &ldquo;{heroTaglineEn}&rdquo;
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.42 }}
            className="text-base sm:text-lg text-[#FAF5EC]/90 mt-2 font-medium tracking-wide"
          >
            {heroTaglineTe}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="max-w-2xl mx-auto text-sm sm:text-base text-[#FAF5EC]/80 mt-6 leading-relaxed"
          >
            {heroIntro}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-4"
          >
            <a
              href="#menu"
              className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-[#D4AF37] text-[#120D0E] font-semibold text-sm hover:bg-[#E6CA6E] transition-all shadow-xl"
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>{tHero.exploreMenu}</span>
            </a>

            <a
              href="#about"
              className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-[#5B121F]/90 text-[#FAF5EC] border border-[#D4AF37]/40 font-semibold text-sm hover:bg-[#7C1A2C] transition-all shadow-xl backdrop-blur-md"
            >
              <span>{tHero.discoverRestaurant}</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <a
              href="#contact"
              className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-white/10 text-[#FAF5EC] border border-white/25 font-semibold text-sm hover:bg-white/20 transition-all backdrop-blur-md"
            >
              <MapPin className="w-4 h-4 text-[#D4AF37]" />
              <span>{tHero.viewLocation}</span>
            </a>
          </motion.div>
        </div>
      </section>

      {/* 2. ABOUT HOTEL KAMAT */}
      <section id="about" className="py-24 bg-[#FAF5EC] text-[#1F1718]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-5"
            >
              <p className="text-xs uppercase tracking-[0.28em] text-[#5B121F] font-semibold mb-3">
                {tAbout.eyebrow}
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1F1718] leading-tight mb-6">
                {tAbout.heading}
              </h2>
              <p className="text-base text-[#4A3B3D] leading-relaxed mb-6">
                {aboutText}
              </p>
              <div className="h-[1px] w-24 bg-[#D4AF37]" />
            </motion.div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {tAbout.pillars.map((pillar, i) => (
                <motion.div
                  key={pillar.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: i * 0.08 }}
                  className="p-6 rounded-3xl bg-white border border-[#5B121F]/10 shadow-sm hover:shadow-lg transition-shadow"
                >
                  <span className="text-xs font-serif italic text-[#D4AF37] bg-[#120D0E] px-2.5 py-1 rounded-full">
                    0{i + 1}
                  </span>
                  <h3 className="font-serif text-2xl font-semibold text-[#1F1718] mt-4 mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#5C4E50] leading-relaxed">
                    {pillar.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED CULINARY CREATIONS */}
      <section
        id="specialities"
        className="py-24 bg-gradient-to-b from-[#1A1113] to-[#120D0E] text-[#FAF5EC]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-[#D4AF37] font-semibold mb-3">
                {tSpec.eyebrow}
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl font-semibold">
                {tSpec.heading}
              </h2>
            </div>
            <p className="text-xs text-[#FAF5EC]/65 max-w-md">
              {tSpec.disclaimer}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {tSpec.items.map((dish, idx) => (
              <motion.div
                key={dish.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className="group rounded-3xl overflow-hidden bg-[#1B1315] border border-[#D4AF37]/20 shadow-2xl grid grid-cols-1 sm:grid-cols-12"
              >
                <div className="sm:col-span-5 relative h-56 sm:h-auto overflow-hidden">
                  <img
                    src={dish.image}
                    alt={dish.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="sm:col-span-7 p-7 flex flex-col justify-center">
                  <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#D4AF37] font-semibold mb-2">
                    <Sparkles className="w-3.5 h-3.5" />
                    {dish.sub}
                  </span>
                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#FAF5EC] mb-3">
                    {dish.title}
                  </h3>
                  <p className="text-sm text-[#FAF5EC]/75 leading-relaxed">
                    {dish.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE DIGITAL MENU */}
      <MenuSection lang={lang} items={menuItems} />

      {/* 5. PHOTO GALLERY */}
      <GallerySection lang={lang} items={galleryItems} />

      {/* 6. REVIEWS & CONTACT */}
      <ReviewsAndContact
        lang={lang}
        settings={settings}
        approvedReviews={approvedReviews}
      />

      {/* FOOTER */}
      <footer className="bg-[#0B0809] text-[#FAF5EC]/80 border-t border-[#D4AF37]/20 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2 space-y-4">
            <BrandLogo variant="light" />
            <p className="text-sm text-[#FAF5EC]/65 max-w-md leading-relaxed">
              Visakhapatnam, Andhra Pradesh — Biryani, Coastal Seafood, North Indian &amp; Indo-Chinese dining. Custom digital concept awaiting final owner verification of hours, phone, and menu pricing.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:border-[#D4AF37] hover:text-[#D4AF37] transition"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="2" width="20" height="20" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                  </svg>
                </a>
              )}
              {settings.facebook_url && (
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:border-[#D4AF37] hover:text-[#D4AF37] transition"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                </a>
              )}
            </div>
          </div>

          <div>
            <h4 className="font-serif text-lg text-[#D4AF37] mb-4">Explore</h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#home" className="hover:text-[#D4AF37] transition">Home</a></li>
              <li><a href="#about" className="hover:text-[#D4AF37] transition">About Us</a></li>
              <li><a href="#menu" className="hover:text-[#D4AF37] transition">Digital Menu</a></li>
              <li><a href="#gallery" className="hover:text-[#D4AF37] transition">Photo Gallery</a></li>
              <li><a href="#reviews" className="hover:text-[#D4AF37] transition">Reviews</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-lg text-[#D4AF37] mb-4">Management</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="#contact" className="hover:text-[#D4AF37] transition">
                  Contact &amp; Map
                </a>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-[#D4AF37] hover:underline"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-[#FAF5EC]/50 gap-2">
          <span>© {new Date().getFullYear()} Hotel Kamat, Visakhapatnam.</span>
          <span>Bilingual Digital Experience (EN / తెలుగు)</span>
        </div>
      </footer>

      {/* Floating Cart & WhatsApp Buttons */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Order Cart"
          className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-[#5B121F] text-[#FAF5EC] shadow-2xl border border-[#D4AF37]/50 hover:bg-[#7C1A2C] hover:scale-105 transition-all cursor-pointer"
        >
          <ShoppingBag className="w-5 h-5 text-[#D4AF37]" />
          <span className="text-xs font-semibold">Order Cart</span>
          <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-[#D4AF37] text-[#120D0E] text-[11px] font-bold">
            {totalCount}
          </span>
        </button>

        <a
          href={
            verifiedWhatsapp
              ? `https://wa.me/${verifiedWhatsapp.replace(/\D/g, "")}`
              : "#enquiry-form"
          }
          target={verifiedWhatsapp ? "_blank" : undefined}
          rel={verifiedWhatsapp ? "noopener noreferrer" : undefined}
          aria-label="WhatsApp Enquiry"
          className="w-14 h-14 rounded-full bg-emerald-600 text-white shadow-2xl flex items-center justify-center hover:bg-emerald-500 hover:scale-105 transition-all border-2 border-white/20"
        >
          <MessageCircle className="w-6 h-6" />
        </a>
      </div>

      <CartDrawer settings={settings} />
    </div>
  );
}
