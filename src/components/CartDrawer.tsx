"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Truck,
  Store,
} from "lucide-react";
import { useCart } from "./CartContext";
import { PhonePeQrCard } from "./PhonePeQrCard";
import type { SiteSettings } from "@/lib/types";

interface CartDrawerProps {
  settings: SiteSettings;
}

export function CartDrawer({ settings }: CartDrawerProps) {
  const {
    entries,
    isOpen,
    setIsOpen,
    updateQty,
    removeItem,
    clearCart,
    totalCount,
    subtotalText,
  } = useCart();

  const [step, setStep] = useState<"cart" | "checkout" | "success">("cart");
  const [orderType, setOrderType] = useState<"delivery" | "pickup">("delivery");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "phonepe_qr">("cod");
  const [paymentRef, setPaymentRef] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedCode, setConfirmedCode] = useState("");

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          phone,
          address: orderType === "delivery" ? address : "Self Pickup at Hotel Kamat",
          landmark,
          order_type: orderType,
          items: entries.map((e) => ({
            id: e.item.id,
            name_en: e.item.name_en,
            price_label: e.item.price_label,
            quantity: e.quantity,
          })),
          subtotal_text: subtotalText,
          payment_method: paymentMethod,
          payment_ref: paymentRef,
          notes,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        orderCode?: string;
      };
      if (!res.ok) {
        setError(data.error || "Could not place order.");
        setSubmitting(false);
        return;
      }

      setConfirmedCode(data.orderCode || "HK-1001");
      clearCart();
      setStep("success");
    } catch {
      setError("Network error while submitting order.");
    } finally {
      setSubmitting(false);
    }
  };

  const closeAndReset = () => {
    setIsOpen(false);
    if (step === "success") {
      setStep("cart");
      setPaymentRef("");
      setNotes("");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAndReset}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end"
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#120D0E] text-[#FAF5EC] h-full flex flex-col border-l border-[#D4AF37]/25 shadow-2xl"
          >
            {/* Header */}
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#D4AF37]" />
                <h2 className="font-serif text-2xl font-semibold">
                  {step === "cart"
                    ? `Your Order (${totalCount})`
                    : step === "checkout"
                    ? "Delivery & Checkout"
                    : "Order Sent to Kitchen"}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeAndReset}
                aria-label="Close Cart"
                className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center hover:bg-[#5B121F] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {step === "cart" && (
                <>
                  {entries.length === 0 ? (
                    <div className="text-center py-16 space-y-3">
                      <ShoppingBag className="w-12 h-12 text-[#D4AF37]/30 mx-auto" />
                      <p className="font-serif text-xl text-[#FAF5EC]/80">
                        Your order cart is empty
                      </p>
                      <p className="text-xs text-[#FAF5EC]/55">
                        Tap &ldquo;+ Add&rdquo; on any available dish in the Digital Menu to start your order.
                      </p>
                    </div>
                  ) : (
                    entries.map(({ item, quantity }) => (
                      <div
                        key={item.id}
                        className="rounded-2xl bg-[#1B1315] border border-white/10 p-4 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <h4 className="font-semibold text-sm truncate">
                            {item.name_en}
                          </h4>
                          <p className="text-xs text-[#D4AF37] mt-0.5">
                            {item.price_label}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, -1)}
                            className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#5B121F] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-sm font-semibold w-5 text-center">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, 1)}
                            className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#5B121F] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            aria-label="Remove item"
                            className="p-1.5 text-rose-400 hover:text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </>
              )}

              {step === "checkout" && (
                <form
                  id="checkout-form"
                  onSubmit={handleCheckoutSubmit}
                  className="space-y-4"
                >
                  <button
                    type="button"
                    onClick={() => setStep("cart")}
                    className="inline-flex items-center gap-1.5 text-xs text-[#D4AF37] hover:underline cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to Cart
                  </button>

                  {/* Delivery vs Pickup */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setOrderType("delivery")}
                      className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                        orderType === "delivery"
                          ? "bg-[#5B121F] border-[#D4AF37]/50 text-white"
                          : "bg-[#1B1315] border-white/10 text-[#FAF5EC]/70"
                      }`}
                    >
                      <Truck className="w-4 h-4" />
                      Home Delivery
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrderType("pickup")}
                      className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                        orderType === "pickup"
                          ? "bg-[#5B121F] border-[#D4AF37]/50 text-white"
                          : "bg-[#1B1315] border-white/10 text-[#FAF5EC]/70"
                      }`}
                    >
                      <Store className="w-4 h-4" />
                      Self Pickup
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs text-[#D4AF37] mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#1B1315] border border-white/10 text-sm focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#D4AF37] mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#1B1315] border border-white/10 text-sm focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  {orderType === "delivery" && (
                    <>
                      <div>
                        <label className="block text-xs text-[#D4AF37] mb-1">
                          Full Delivery Address (Visakhapatnam) *
                        </label>
                        <textarea
                          required
                          rows={2}
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Door No, Building, Street, Area, PIN code"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#1B1315] border border-white/10 text-sm focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#D4AF37] mb-1">
                          Landmark (Optional)
                        </label>
                        <input
                          type="text"
                          value={landmark}
                          onChange={(e) => setLandmark(e.target.value)}
                          placeholder="Near junction, apartment, or landmark"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#1B1315] border border-white/10 text-sm focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-xs text-[#D4AF37] mb-1">
                      Cooking / Delivery Notes
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Spice level, cutlery, gate instructions..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#1B1315] border border-white/10 text-sm focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  {/* Payment Method */}
                  <div className="space-y-2.5 pt-2 border-t border-white/10">
                    <label className="block text-xs text-[#D4AF37] uppercase tracking-wider font-semibold">
                      Payment Method
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("cod")}
                        className={`py-2.5 px-3 rounded-xl text-xs font-semibold border cursor-pointer ${
                          paymentMethod === "cod"
                            ? "bg-[#5B121F] border-[#D4AF37]/50 text-white"
                            : "bg-[#1B1315] border-white/10 text-[#FAF5EC]/70"
                        }`}
                      >
                        {orderType === "delivery"
                          ? "Cash on Delivery"
                          : "Pay at Pickup"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("phonepe_qr")}
                        className={`py-2.5 px-3 rounded-xl text-xs font-semibold border cursor-pointer ${
                          paymentMethod === "phonepe_qr"
                            ? "bg-[#5f259f] border-[#D4AF37]/60 text-white"
                            : "bg-[#1B1315] border-white/10 text-[#FAF5EC]/70"
                        }`}
                      >
                        PhonePe / UPI QR
                      </button>
                    </div>

                    {paymentMethod === "phonepe_qr" && (
                      <div className="space-y-3 pt-1">
                        <PhonePeQrCard
                          settings={settings}
                          amountNote={`Order Total: ${subtotalText}`}
                          compact
                        />
                        <div>
                          <label className="block text-xs text-[#D4AF37] mb-1">
                            PhonePe / UPI Transaction ID (UTR)
                          </label>
                          <input
                            type="text"
                            value={paymentRef}
                            onChange={(e) => setPaymentRef(e.target.value)}
                            placeholder="Enter 12-digit UTR / Reference ID"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#1B1315] border border-white/10 text-sm focus:outline-none focus:border-[#D4AF37]"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {error && (
                    <p className="text-xs text-rose-400 bg-rose-950/50 border border-rose-500/30 rounded-xl px-3 py-2">
                      {error}
                    </p>
                  )}
                </form>
              )}

              {step === "success" && (
                <div className="text-center py-10 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-950 border border-emerald-400/40 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <p className="text-xs uppercase tracking-[0.24em] text-[#D4AF37]">
                    Order Reference: {confirmedCode}
                  </p>
                  <h3 className="font-serif text-3xl font-semibold">
                    Order Sent to Hotel Kamat Admin
                  </h3>
                  <p className="text-sm text-[#FAF5EC]/75 leading-relaxed">
                    Thank you, <span className="text-white font-medium">{customerName}</span>! Your order has been transmitted to the Hotel Kamat Admin Dashboard for confirmation and dispatch.
                  </p>
                  <button
                    type="button"
                    onClick={closeAndReset}
                    className="mt-4 px-7 py-3 rounded-full bg-[#D4AF37] text-[#120D0E] font-semibold text-sm hover:bg-[#E6CA6E] cursor-pointer"
                  >
                    Continue Browsing
                  </button>
                </div>
              )}
            </div>

            {/* Footer */}
            {step === "cart" && entries.length > 0 && (
              <div className="p-5 border-t border-white/10 bg-[#171112] space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#FAF5EC]/70">Estimated Total</span>
                  <span className="font-semibold text-[#D4AF37]">{subtotalText}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setStep("checkout")}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#D4AF37] text-[#120D0E] font-semibold text-sm hover:bg-[#E6CA6E] cursor-pointer"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {step === "checkout" && (
              <div className="p-5 border-t border-white/10 bg-[#171112]">
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-full bg-[#D4AF37] text-[#120D0E] font-semibold text-sm hover:bg-[#E6CA6E] cursor-pointer disabled:opacity-60"
                >
                  {submitting ? "Sending Order to Admin..." : "Confirm & Place Order"}
                </button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
