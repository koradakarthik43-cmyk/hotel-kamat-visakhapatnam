import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { getAdminSession } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  ensureSeeded();
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const itemId = Number(id);
  if (!Number.isFinite(itemId)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const db = getDb();
    const existing = db
      .prepare("SELECT * FROM menu_items WHERE id = ?")
      .get(itemId);

    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const fields = [
      "name_en",
      "name_te",
      "category",
      "description_en",
      "description_te",
      "price_label",
      "is_veg",
      "is_popular",
      "is_available",
      "image_url",
      "image_verified",
      "sort_order",
    ];

    const updates: string[] = [];
    const values: Array<string | number> = [];

    for (const f of fields) {
      if (f in body) {
        updates.push(`${f} = ?`);
        const val = body[f];
        if (
          f === "is_veg" ||
          f === "is_popular" ||
          f === "is_available" ||
          f === "image_verified"
        ) {
          values.push(val ? 1 : 0);
        } else if (f === "sort_order") {
          values.push(Number(val) || 0);
        } else {
          values.push(String(val ?? ""));
        }
      }
    }

    if (updates.length > 0) {
      values.push(itemId);
      db.prepare(`UPDATE menu_items SET ${updates.join(", ")} WHERE id = ?`).run(
        ...values
      );
    }

    const updated = db
      .prepare("SELECT * FROM menu_items WHERE id = ?")
      .get(itemId);
    return NextResponse.json({ item: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update menu item." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  ensureSeeded();
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const itemId = Number(id);
  if (!Number.isFinite(itemId)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM menu_items WHERE id = ?").run(itemId);
  return NextResponse.json({ ok: true });
}
