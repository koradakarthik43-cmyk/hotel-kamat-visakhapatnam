"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Star,
  ExternalLink,
  MapPin,
  Clock,
  Phone,
  MessageCircle,
  Send,
  CheckCircle2,
  Users,
} from "lucide-react";
import { Lang, UI_COPY } from "@/lib/i18n";
import { PhonePeQrCard } from "./PhonePeQrCard";
import type { SiteSettings } from "@/lib/types";

interface ApprovedReview {
  id: number;
  name: string;
  message: string;
  rating: number | null;
  created_at: string;
}

interface ReviewsAndContactProps {
  lang: Lang;
  settings: SiteSettings;
  approvedReviews: ApprovedReview[];
}

export function ReviewsAndContact({
  lang,
  settings,
  approvedReviews,
}: ReviewsAndContactProps) {
  const tr = UI_COPY[lang].reviews;
  const tc = UI_COPY[lang].contact;

  // Feedback form state
  const [fbName, setFbName] = useState("");
  const [fbRating, setFbRating] = useState(5);
  const [fbMessage, setFbMessage] = useState("");
  const [fbStatus, setFbStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  // Enquiry / Booking form state
  const [eqName, setEqName] = useState("");
  const [eqPhone, setEqPhone] = useState("");
  const [eqType, setEqType] = useState<"enquiry" | "booking">("booking");
  const [eqGuests, setEqGuests] = useState(4);
  const [eqDate, setEqDate] = useState("");
  const [eqMessage, setEqMessage] = useState("");
  const [eqPaymentMethod, setEqPaymentMethod] = useState<"pay_at_restaurant" | "phonepe_qr">(
    "pay_at_restaurant"
  );
  const [eqPaymentRef, setEqPaymentRef] = useState("");
  const [eqStatus, setEqStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  const submitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fbName.trim() || !fbMessage.trim()) return;
    setFbStatus("sending");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fbName,
          type: "feedback",
          rating: fbRating,
          message: fbMessage,
        }),
      });
      if (!res.ok) throw new Error();
      setFbStatus("done");
      setFbName("");
      setFbMessage("");
    } catch {
      setFbStatus("error");
    }
  };

  const submitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eqName.trim() || !eqMessage.trim()) return;
    setEqStatus("sending");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: eqName,
          phone: eqPhone,
          type: eqType,
          guests: eqGuests,
          preferred_date: eqDate,
          message: eqMessage,
          payment_method: eqType === "booking" ? eqPaymentMethod : "pay_at_restaurant",
          payment_ref: eqType === "booking" ? eqPaymentRef : "",
        }),
      });
      if (!res.ok) throw new Error();
      setEqStatus("done");
      setEqName("");
      setEqPhone("");
      setEqMessage("");
      setEqPaymentRef("");
    } catch {
      setEqStatus("error");
    }
  };

  const verifiedPhone = (settings.phone || "").trim();
  const verifiedWhatsapp = (settings.whatsapp || "").trim();
  const address =
    lang === "te" ? settings.address_te : settings.address_en;
  const hours =
    lang === "te" ? settings.opening_hours_te : settings.opening_hours_en;
  const mapsUrl =
    settings.google_maps_url ||
    "https://www.google.com/maps/search/?api=1&query=Hotel+Kamat+Visakhapatnam+Andhra+Pradesh";
  const reviewsUrl = settings.google_reviews_url || mapsUrl;

  return (
    <>
      {/* REVIEWS SECTION */}
      <section
        id="reviews"
        className="py-24 bg-[#F2E8D7] text-[#1F1718] relative"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left: Verified Google Maps Rating Card & Approved Feedback */}
            <div className="lg:col-span-7 space-y-8">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-[#5B121F] font-semibold mb-3">
                  {tr.eyebrow}
                </p>
                <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1F1718]">
                  {tr.heading}
                </h2>
              </div>

              {/* Verified Google Maps Card */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="rounded-3xl bg-[#120D0E] text-[#FAF5EC] p-8 shadow-2xl border border-[#D4AF37]/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
              >
                <div>
                  <span className="text-xs uppercase tracking-[0.22em] text-[#D4AF37] font-semibold">
                    {tr.googleRatingLabel}
                  </span>
                  <div className="flex items-baseline gap-3 mt-2">
                    <span className="font-serif text-5xl font-bold text-[#FAF5EC]">
                      3.9
                    </span>
                    <span className="text-lg text-[#FAF5EC]/60">/ 5.0</span>
                  </div>
                  <div className="flex items-center gap-1 mt-2 text-[#D4AF37]">
                    {[1, 2, 3, 4].map((s) => (
                      <Star key={s} className="w-4 h-4 fill-[#D4AF37]" />
                    ))}
                    <Star className="w-4 h-4 text-[#D4AF37]/40" />
                  </div>
                  <p className="text-sm text-[#FAF5EC]/75 mt-3">
                    {tr.googleCountLabel}
                  </p>
                </div>

                <a
                  href={reviewsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#D4AF37] text-[#120D0E] font-semibold text-sm hover:bg-[#E6CA6E] transition-all shadow-lg shrink-0"
                >
                  <span>{tr.viewGoogleBtn}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </motion.div>

              {/* Approved Guest Reviews (Authentic only) */}
              <div>
                <h3 className="font-serif text-2xl font-semibold mb-4">
                  {tr.approvedHeading}
                </h3>
                {approvedReviews.length === 0 ? (
                  <p className="text-sm text-[#5C4E50] bg-white/70 rounded-2xl p-5 border border-[#5B121F]/10">
                    {tr.noApproved}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {approvedReviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="rounded-2xl bg-white p-5 border border-[#5B121F]/10 shadow-sm"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-semibold text-sm text-[#1F1718]">
                            {rev.name}
                          </span>
                          {rev.rating && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B121F]">
                              <Star className="w-3.5 h-3.5 fill-[#D4AF37] text-[#D4AF37]" />
                              {rev.rating}/5
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-[#4A3B3D] leading-relaxed">
                          &ldquo;{rev.message}&rdquo;
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right: Authentic Guest Feedback Form */}
            <div className="lg:col-span-5">
              <form
                onSubmit={submitFeedback}
                className="rounded-3xl bg-white p-8 shadow-xl border border-[#5B121F]/10"
              >
                <h3 className="font-serif text-2xl font-semibold mb-2">
                  {tr.feedbackHeading}
                </h3>
                <p className="text-xs text-[#5C4E50] mb-6">
                  All submitted feedback is reviewed by Hotel Kamat management before publishing.
                </p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#5B121F] mb-1.5">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fbName}
                      onChange={(e) => setFbName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full px-4 py-3 rounded-xl bg-[#FAF5EC] border border-[#5B121F]/15 text-sm focus:outline-none focus:border-[#5B121F]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#5B121F] mb-1.5">
                      Rating
                    </label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setFbRating(star)}
                          aria-label={`Rate ${star} stars`}
                          className="p-1.5 rounded-lg hover:bg-[#FAF5EC] cursor-pointer"
                        >
                          <Star
                            className={`w-6 h-6 ${
                              star <= fbRating
                                ? "fill-[#D4AF37] text-[#D4AF37]"
                                : "text-[#D4AF37]/30"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#5B121F] mb-1.5">
                      Your Experience
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={fbMessage}
                      onChange={(e) => setFbMessage(e.target.value)}
                      placeholder="Tell us about your meal or service..."
                      className="w-full px-4 py-3 rounded-xl bg-[#FAF5EC] border border-[#5B121F]/15 text-sm focus:outline-none focus:border-[#5B121F]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={fbStatus === "sending"}
                    className="w-full py-3.5 rounded-full bg-[#5B121F] text-[#FAF5EC] font-semibold text-sm hover:bg-[#7C1A2C] transition-all shadow-md cursor-pointer disabled:opacity-60"
                  >
                    {fbStatus === "sending" ? "Submitting..." : "Submit Feedback"}
                  </button>

                  {fbStatus === "done" && (
                    <p className="text-xs text-emerald-700 flex items-center gap-1.5 pt-1">
                      <CheckCircle2 className="w-4 h-4" />
                      Thank you! Your feedback has been sent to management.
                    </p>
                  )}
                  {fbStatus === "error" && (
                    <p className="text-xs text-rose-700 pt-1">
                      Unable to submit right now. Please try again.
                    </p>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* LOCATION & CONTACT SECTION */}
      <section
        id="contact"
        className="py-24 bg-[#120D0E] text-[#FAF5EC] relative"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <p className="text-xs uppercase tracking-[0.28em] text-[#D4AF37] font-semibold mb-3">
              {tc.eyebrow}
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-semibold">
              {tc.heading}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left: Map + Info Cards */}
            <div className="lg:col-span-6 space-y-6">
              <div className="rounded-3xl overflow-hidden border border-[#D4AF37]/25 h-72 bg-[#1B1315] shadow-2xl">
                <iframe
                  title="Hotel Kamat Visakhapatnam Map"
                  src="https://www.google.com/maps?q=Hotel+Kamat+Visakhapatnam+Andhra+Pradesh+India&output=embed"
                  className="w-full h-full border-0 grayscale-[20%] contrast-[1.05]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-[#1B1315] border border-white/10">
                  <div className="flex items-center gap-2 text-[#D4AF37] text-xs font-semibold uppercase tracking-wider mb-2">
                    <MapPin className="w-4 h-4" />
                    <span>{tc.addressLabel}</span>
                  </div>
                  <p className="text-sm text-[#FAF5EC]/85 leading-relaxed">
                    {address}
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-[#1B1315] border border-white/10">
                  <div className="flex items-center gap-2 text-[#D4AF37] text-xs font-semibold uppercase tracking-wider mb-2">
                    <Clock className="w-4 h-4" />
                    <span>{tc.hoursLabel}</span>
                  </div>
                  <p className="text-sm text-[#FAF5EC]/85 leading-relaxed">
                    {hours}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#D4AF37] text-[#120D0E] font-semibold text-sm hover:bg-[#E6CA6E] transition-all"
                >
                  <MapPin className="w-4 h-4" />
                  <span>{tc.directions}</span>
                </a>

                {verifiedPhone ? (
                  <a
                    href={`tel:${verifiedPhone}`}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#5B121F] text-[#FAF5EC] border border-[#D4AF37]/30 font-semibold text-sm hover:bg-[#7C1A2C] transition-all"
                  >
                    <Phone className="w-4 h-4" />
                    <span>{verifiedPhone}</span>
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-[#1B1315] text-[#FAF5EC]/60 border border-white/10 text-xs">
                    <Phone className="w-4 h-4 text-[#D4AF37]" />
                    <span>{tc.phoneUnconfirmed}</span>
                  </span>
                )}

                {verifiedWhatsapp ? (
                  <a
                    href={`https://wa.me/${verifiedWhatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-emerald-700 text-white font-semibold text-sm hover:bg-emerald-600 transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{tc.whatsappBtn}</span>
                  </a>
                ) : (
                  <a
                    href="#enquiry-form"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#1B1315] text-[#D4AF37] border border-[#D4AF37]/30 font-semibold text-sm hover:bg-[#5B121F] hover:text-white transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{tc.whatsappBtn}</span>
                  </a>
                )}
              </div>
            </div>

            {/* Right: Enquiry & Table Request Form */}
            <div className="lg:col-span-6" id="enquiry-form">
              <form
                onSubmit={submitEnquiry}
                className="rounded-3xl bg-[#1B1315] p-8 border border-[#D4AF37]/20 shadow-2xl space-y-5"
              >
                <h3 className="font-serif text-2xl font-semibold text-[#FAF5EC]">
                  {tc.formTitle}
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setEqType("booking")}
                    className={`py-2.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      eqType === "booking"
                        ? "bg-[#5B121F] border-[#D4AF37]/50 text-[#FAF5EC]"
                        : "bg-[#120D0E] border-white/10 text-[#FAF5EC]/70"
                    }`}
                  >
                    Table Booking Request
                  </button>
                  <button
                    type="button"
                    onClick={() => setEqType("enquiry")}
                    className={`py-2.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      eqType === "enquiry"
                        ? "bg-[#5B121F] border-[#D4AF37]/50 text-[#FAF5EC]"
                        : "bg-[#120D0E] border-white/10 text-[#FAF5EC]/70"
                    }`}
                  >
                    General / Catering Enquiry
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#D4AF37] uppercase tracking-wider mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={eqName}
                      onChange={(e) => setEqName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-4 py-3 rounded-xl bg-[#120D0E] border border-white/10 text-sm text-[#FAF5EC] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#D4AF37] uppercase tracking-wider mb-1.5">
                      Phone / Contact
                    </label>
                    <input
                      type="tel"
                      value={eqPhone}
                      onChange={(e) => setEqPhone(e.target.value)}
                      placeholder="Your contact number"
                      className="w-full px-4 py-3 rounded-xl bg-[#120D0E] border border-white/10 text-sm text-[#FAF5EC] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                {eqType === "booking" && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-[#D4AF37] uppercase tracking-wider mb-1.5">
                          Guests
                        </label>
                        <div className="relative">
                          <Users className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="number"
                            min={1}
                            max={50}
                            value={eqGuests}
                            onChange={(e) => setEqGuests(Number(e.target.value))}
                            className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#120D0E] border border-white/10 text-sm text-[#FAF5EC] focus:outline-none focus:border-[#D4AF37]"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-[#D4AF37] uppercase tracking-wider mb-1.5">
                          Preferred Date &amp; Time
                        </label>
                        <input
                          type="datetime-local"
                          value={eqDate}
                          onChange={(e) => setEqDate(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl bg-[#120D0E] border border-white/10 text-sm text-[#FAF5EC] focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-1">
                      <label className="block text-xs text-[#D4AF37] uppercase tracking-wider">
                        Booking Payment Option
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setEqPaymentMethod("pay_at_restaurant")}
                          className={`py-2.5 px-3 rounded-xl text-xs font-semibold border cursor-pointer ${
                            eqPaymentMethod === "pay_at_restaurant"
                              ? "bg-[#5B121F] border-[#D4AF37]/50 text-white"
                              : "bg-[#120D0E] border-white/10 text-[#FAF5EC]/70"
                          }`}
                        >
                          Pay at Restaurant
                        </button>
                        <button
                          type="button"
                          onClick={() => setEqPaymentMethod("phonepe_qr")}
                          className={`py-2.5 px-3 rounded-xl text-xs font-semibold border cursor-pointer ${
                            eqPaymentMethod === "phonepe_qr"
                              ? "bg-[#5f259f] border-[#D4AF37]/60 text-white"
                              : "bg-[#120D0E] border-white/10 text-[#FAF5EC]/70"
                          }`}
                        >
                          PhonePe / UPI QR
                        </button>
                      </div>

                      {eqPaymentMethod === "phonepe_qr" && (
                        <div className="space-y-3 pt-1">
                          <PhonePeQrCard
                            settings={settings}
                            amountNote={
                              settings.booking_advance_amount
                                ? `Booking Advance: ${settings.booking_advance_amount}`
                                : undefined
                            }
                            compact
                          />
                          <div>
                            <label className="block text-xs text-[#D4AF37] mb-1">
                              PhonePe / UPI Transaction ID (UTR)
                            </label>
                            <input
                              type="text"
                              value={eqPaymentRef}
                              onChange={(e) => setEqPaymentRef(e.target.value)}
                              placeholder="Enter 12-digit UTR / Reference ID after paying"
                              className="w-full px-4 py-2.5 rounded-xl bg-[#120D0E] border border-white/10 text-sm text-[#FAF5EC] focus:outline-none focus:border-[#D4AF37]"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs text-[#D4AF37] uppercase tracking-wider mb-1.5">
                    Message / Special Requests *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={eqMessage}
                    onChange={(e) => setEqMessage(e.target.value)}
                    placeholder="Share your enquiry, preferred seating, or event details..."
                    className="w-full px-4 py-3 rounded-xl bg-[#120D0E] border border-white/10 text-sm text-[#FAF5EC] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={eqStatus === "sending"}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#D4AF37] text-[#120D0E] font-semibold text-sm hover:bg-[#E6CA6E] transition-all cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {eqStatus === "sending" ? "Sending..." : "Send Enquiry"}
                  </span>
                </button>

                {eqStatus === "done" && (
                  <p className="text-xs text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Request received! Management can view and confirm it in the Admin Dashboard.
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
