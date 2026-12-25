"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Globe, ShieldCheck } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { Lang, UI_COPY } from "@/lib/i18n";
import type { SiteSettings } from "@/lib/types";

interface NavbarProps {
  lang: Lang;
  onToggleLang: () => void;
  settings: SiteSettings;
}

export function Navbar({ lang, onToggleLang, settings }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = UI_COPY[lang].nav;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const promoEnabled = settings.promo_banner_enabled === "true";
  const promoText =
    lang === "te"
      ? settings.promo_banner_te || ""
      : settings.promo_banner_en || "";

  const links = [
    { href: "#home", label: t.home },
    { href: "#about", label: t.about },
    { href: "#specialities", label: t.specialities },
    { href: "#menu", label: t.menu },
    { href: "#gallery", label: t.gallery },
    { href: "#reviews", label: t.reviews },
    { href: "#contact", label: t.contact },
  ];

  return (
    <header className="fixed top-0 inset-x-0 z-50">
      {promoEnabled && promoText && (
        <div className="bg-[#5B121F] text-[#FAF5EC] text-xs py-1.5 px-4 text-center border-b border-[#D4AF37]/30 tracking-wide">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#D4AF37] mr-2 align-middle" />
          {promoText}
        </div>
      )}

      <nav
        aria-label="Primary Navigation"
        className={`transition-all duration-500 ${
          scrolled
            ? "bg-[#120D0E]/92 backdrop-blur-xl border-b border-[#D4AF37]/20 py-3 shadow-2xl"
            : "bg-gradient-to-b from-[#120D0E]/85 to-transparent py-4"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <a href="#home" aria-label="Hotel Kamat Home">
            <BrandLogo variant="light" />
          </a>

          {/* Desktop Links */}
          <div className="hidden lg:flex items-center gap-7">
            {links.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-[#FAF5EC]/85 hover:text-[#D4AF37] transition-colors tracking-wide"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleLang}
              aria-label="Switch Language"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-[#D4AF37]/40 bg-[#1B1315]/80 text-[#FAF5EC] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-all cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{lang === "en" ? "తెలుగు" : "English"}</span>
            </button>

            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-[#FAF5EC]/20 text-[#FAF5EC]/80 hover:border-[#D4AF37]/60 hover:text-[#D4AF37] transition-all"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t.admin}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle Menu"
              className="lg:hidden p-2 rounded-lg text-[#FAF5EC] hover:bg-white/10 transition"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="lg:hidden bg-[#120D0E]/98 backdrop-blur-2xl border-b border-[#D4AF37]/25 px-6 py-6 shadow-2xl"
          >
            <div className="flex flex-col space-y-4">
              {links.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="text-base font-medium text-[#FAF5EC] hover:text-[#D4AF37] py-1 border-b border-white/5"
                >
                  {item.label}
                </a>
              ))}
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#D4AF37] pt-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{t.admin} Dashboard</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
