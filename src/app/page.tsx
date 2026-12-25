import React from "react";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { HomeClient } from "@/components/HomeClient";
import type { MenuItem, GalleryItem, SiteSettings } from "@/lib/types";

export const dynamic = "force-dynamic";

export default function HomePage() {
  ensureSeeded();
  const db = getDb();

  const menuItems = db
    .prepare("SELECT * FROM menu_items ORDER BY sort_order ASC, id ASC")
    .all()
    .map((r) => ({ ...r })) as unknown as MenuItem[];

  const galleryItems = db
    .prepare("SELECT * FROM gallery_items ORDER BY is_verified_authentic DESC, id DESC")
    .all()
    .map((r) => ({ ...r })) as unknown as GalleryItem[];

  const settingsRows = db
    .prepare("SELECT key, value FROM site_settings")
    .all() as unknown as Array<{ key: string; value: string }>;

  const settings: SiteSettings = {};
  for (const r of settingsRows) {
    settings[r.key] = r.value;
  }

  const approvedReviews = db
    .prepare(
      `SELECT id, name, message, rating, created_at
       FROM enquiries
       WHERE type = 'feedback' AND is_approved_public = 1
       ORDER BY id DESC`
    )
    .all()
    .map((r) => ({ ...r })) as unknown as Array<{
    id: number;
    name: string;
    message: string;
    rating: number | null;
    created_at: string;
  }>;

  return (
    <HomeClient
      menuItems={menuItems}
      galleryItems={galleryItems}
      settings={settings}
      approvedReviews={approvedReviews}
    />
  );
}
