import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  ensureSeeded();
  const db = getDb();
  const items = db
    .prepare("SELECT * FROM gallery_items ORDER BY is_verified_authentic DESC, id DESC")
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
      title_en?: string;
      title_te?: string;
      category?: string;
      description_en?: string;
      image_url?: string;
      is_verified_authentic?: boolean | number;
    };

    if (!body.title_en || !body.category || !body.image_url) {
      return NextResponse.json(
        { error: "Title, category, and image are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const info = db
      .prepare(
        `INSERT INTO gallery_items (title_en, title_te, category, description_en, image_url, is_verified_authentic)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        body.title_en.trim(),
        (body.title_te || "").trim(),
        body.category.trim(),
        (body.description_en || "").trim(),
        body.image_url.trim(),
        body.is_verified_authentic ? 1 : 0
      );

    const created = db
      .prepare("SELECT * FROM gallery_items WHERE id = ?")
      .get(info.lastInsertRowid);

    return NextResponse.json({ item: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to add gallery item." },
      { status: 500 }
    );
  }
}
