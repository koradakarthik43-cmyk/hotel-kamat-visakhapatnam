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
    const body = (await req.json()) as {
      status?: string;
      is_approved_public?: boolean | number;
    };
    const db = getDb();

    if (body.status) {
      db.prepare("UPDATE enquiries SET status = ? WHERE id = ?").run(
        body.status,
        itemId
      );
    }
    if ("is_approved_public" in body) {
      db.prepare("UPDATE enquiries SET is_approved_public = ? WHERE id = ?").run(
        body.is_approved_public ? 1 : 0,
        itemId
      );
    }

    const updated = db
      .prepare("SELECT * FROM enquiries WHERE id = ?")
      .get(itemId);
    return NextResponse.json({ item: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update enquiry." },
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
  db.prepare("DELETE FROM enquiries WHERE id = ?").run(itemId);
  return NextResponse.json({ ok: true });
}
