"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, ArrowLeft, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export function AdminLogin() {
  const router = useRouter();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        setLoading(false);
        return;
      }
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D090A] text-[#FAF5EC] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(91,18,31,0.35),_transparent_60%)] pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <BrandLogo variant="light" />
          <p className="text-xs uppercase tracking-[0.26em] text-[#D4AF37] mt-4">
            Management &amp; CMS Portal
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-[#161012]/90 backdrop-blur-xl border border-[#D4AF37]/25 p-8 shadow-2xl space-y-5"
        >
          <div className="flex items-center gap-2 text-sm font-medium text-[#FAF5EC]/85">
            <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
            <span>Sign in to Hotel Kamat Admin</span>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-[#D4AF37] mb-1.5">
              Username
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#0D090A] border border-white/10 text-sm text-[#FAF5EC] focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-[#D4AF37] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#D4AF37]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#0D090A] border border-white/10 text-sm text-[#FAF5EC] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          {error && (
            <p className="text-xs text-rose-400 bg-rose-950/50 border border-rose-500/30 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-[#D4AF37] text-[#120D0E] font-semibold text-sm hover:bg-[#E6CA6E] transition-all cursor-pointer disabled:opacity-60"
          >
            {loading ? "Authenticating..." : "Access Admin Dashboard"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#FAF5EC]/60 hover:text-[#D4AF37] transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
