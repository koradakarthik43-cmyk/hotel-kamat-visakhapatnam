import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";

export async function GET() {
  ensureSeeded();
  const db = getDb();
  const approved = db
    .prepare(
      `SELECT id, name, message, rating, created_at
       FROM enquiries
       WHERE type = 'feedback' AND is_approved_public = 1
       ORDER BY id DESC`
    )
    .all();

  return NextResponse.json({
    googleSummary: {
      rating: 3.9,
      reviewCount: "16,350+",
      source: "Google Maps Listing (Verified Reference)",
    },
    approvedReviews: approved,
  });
}
