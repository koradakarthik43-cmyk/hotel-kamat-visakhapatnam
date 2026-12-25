"use client";

import React, { createContext, useContext, useState, useMemo } from "react";
import type { MenuItem } from "@/lib/types";

export interface CartEntry {
  item: MenuItem;
  quantity: number;
}

interface CartContextValue {
  entries: CartEntry[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  addItem: (item: MenuItem) => void;
  updateQty: (id: number, delta: number) => void;
  removeItem: (id: number) => void;
  clearCart: () => void;
  totalCount: number;
  subtotalText: string;
}

const CartContext = createContext<CartContextValue | null>(null);

export function parseNumericPrice(priceLabel: string): number | null {
  // Only parse if it looks like an actual numeric price (e.g. ₹280, 280, Rs. 350)
  // and NOT a placeholder like "₹ — (Confirm Price)"
  if (/confirm/i.test(priceLabel)) return null;
  const match = priceLabel.match(/(\d+(?:\.\d+)?)/);
  return match ? Number(match[1]) : null;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<CartEntry[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const addItem = (item: MenuItem) => {
    setEntries((prev) => {
      const idx = prev.findIndex((e) => e.item.id === item.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { item, quantity: 1 }];
    });
  };

  const updateQty = (id: number, delta: number) => {
    setEntries((prev) =>
      prev
        .map((e) =>
          e.item.id === id ? { ...e, quantity: e.quantity + delta } : e
        )
        .filter((e) => e.quantity > 0)
    );
  };

  const removeItem = (id: number) => {
    setEntries((prev) => prev.filter((e) => e.item.id !== id));
  };

  const clearCart = () => setEntries([]);

  const totalCount = useMemo(
    () => entries.reduce((sum, e) => sum + e.quantity, 0),
    [entries]
  );

  const subtotalText = useMemo(() => {
    if (entries.length === 0) return "₹0";
    let numericTotal = 0;
    let hasUnconfirmed = false;
    for (const e of entries) {
      const p = parseNumericPrice(e.item.price_label);
      if (p === null) {
        hasUnconfirmed = true;
      } else {
        numericTotal += p * e.quantity;
      }
    }
    if (hasUnconfirmed && numericTotal === 0) {
      return "To be confirmed by restaurant";
    }
    if (hasUnconfirmed) {
      return `₹${numericTotal} + unconfirmed items`;
    }
    return `₹${numericTotal}`;
  }, [entries]);

  return (
    <CartContext.Provider
      value={{
        entries,
        isOpen,
        setIsOpen,
        addItem,
        updateQty,
        removeItem,
        clearCart,
        totalCount,
        subtotalText,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
