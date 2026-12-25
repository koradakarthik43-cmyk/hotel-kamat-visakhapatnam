import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  ensureSeeded();
  const db = getDb();
  const items = db
    .prepare("SELECT * FROM menu_items ORDER BY sort_order ASC, id ASC")
    .all();
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  ensureSeeded();
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      name_en?: string;
      name_te?: string;
      category?: string;
      description_en?: string;
      description_te?: string;
      price_label?: string;
      is_veg?: boolean | number;
      is_popular?: boolean | number;
      is_available?: boolean | number;
      image_url?: string;
      image_verified?: boolean | number;
    };

    if (!body.name_en || !body.category) {
      return NextResponse.json(
        { error: "Dish name and category are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const maxOrder = (
      db.prepare("SELECT COALESCE(MAX(sort_order), 0) as m FROM menu_items").get() as {
        m: number;
      }
    ).m;

    const info = db
      .prepare(
        `INSERT INTO menu_items (
          name_en, name_te, category, description_en, description_te,
          price_label, is_veg, is_popular, is_available, image_url, image_verified, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        body.name_en.trim(),
        (body.name_te || "").trim(),
        body.category.trim(),
        (body.description_en || "").trim(),
        (body.description_te || "").trim(),
        (body.price_label || "₹ — (Confirm Price)").trim(),
        body.is_veg ? 1 : 0,
        body.is_popular ? 1 : 0,
        body.is_available === false || body.is_available === 0 ? 0 : 1,
        (body.image_url || "").trim(),
        body.image_verified ? 1 : 0,
        maxOrder + 1
      );

    const created = db
      .prepare("SELECT * FROM menu_items WHERE id = ?")
      .get(info.lastInsertRowid);

    return NextResponse.json({ item: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create menu item." },
      { status: 500 }
    );
  }
}
