"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { QrCode, Copy, Check } from "lucide-react";
import type { SiteSettings } from "@/lib/types";

interface PhonePeQrCardProps {
  settings: SiteSettings;
  amountNote?: string;
  compact?: boolean;
}

export function PhonePeQrCard({
  settings,
  amountNote,
  compact = false,
}: PhonePeQrCardProps) {
  const [generatedQr, setGeneratedQr] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const uploadedQr = (settings.phonepe_qr_image || "").trim();
  const upiId = (settings.phonepe_upi_id || "").trim();
  const instructions = (settings.payment_instructions || "").trim();

  useEffect(() => {
    if (!uploadedQr && upiId) {
      const upiUri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(
        "Hotel Kamat Visakhapatnam"
      )}&cu=INR`;
      QRCode.toDataURL(upiUri, {
        width: 220,
        margin: 2,
        color: { dark: "#1F1718", light: "#FFFFFF" },
      })
        .then(setGeneratedQr)
        .catch(() => {});
    }
  }, [uploadedQr, upiId]);

  const qrSrc = uploadedQr || generatedQr;

  const copyUpi = () => {
    if (!upiId) return;
    navigator.clipboard?.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`rounded-2xl border border-[#5f259f]/40 bg-[#1B1224] text-[#FAF5EC] ${
        compact ? "p-4" : "p-5"
      } space-y-3`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#5f259f] text-white font-bold text-xs">
            Pe
          </span>
          <div>
            <p className="text-xs font-semibold text-white">
              PhonePe / UPI QR Payment
            </p>
            {amountNote && (
              <p className="text-[11px] text-[#D4AF37]">{amountNote}</p>
            )}
          </div>
        </div>
        <QrCode className="w-4 h-4 text-[#D4AF37]" />
      </div>

      {qrSrc ? (
        <div className="flex flex-col items-center bg-white rounded-xl p-3">
          <img
            src={qrSrc}
            alt="Hotel Kamat PhonePe QR Code"
            className="w-44 h-44 object-contain"
          />
          {upiId && (
            <button
              type="button"
              onClick={copyUpi}
              className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF5EC] text-[#1F1718] text-[11px] font-medium border border-[#5B121F]/15 hover:bg-[#F2E8D7] cursor-pointer"
            >
              <span>UPI: {upiId}</span>
              {copied ? (
                <Check className="w-3 h-3 text-emerald-700" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-xl bg-black/30 border border-dashed border-[#D4AF37]/30 p-4 text-center text-xs text-[#FAF5EC]/75">
          PhonePe QR &amp; UPI ID have not been configured by management yet. You can still submit your request and pay upon confirmation.
        </div>
      )}

      {instructions && (
        <p className="text-[11px] text-[#FAF5EC]/75 leading-relaxed">
          {instructions}
        </p>
      )}
    </div>
  );
}
