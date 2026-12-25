import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  ensureSeeded();
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = getDb();
  const items = db
    .prepare("SELECT * FROM enquiries ORDER BY id DESC")
    .all();
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  ensureSeeded();
  try {
    const body = (await req.json()) as {
      name?: string;
      phone?: string;
      email?: string;
      type?: "enquiry" | "booking" | "feedback";
      guests?: number;
      preferred_date?: string;
      message?: string;
      rating?: number | null;
      payment_method?: string;
      payment_ref?: string;
    };

    const name = (body.name || "").trim();
    const message = (body.message || "").trim();
    if (!name || !message) {
      return NextResponse.json(
        { error: "Name and message are required." },
        { status: 400 }
      );
    }

    const type =
      body.type === "booking" || body.type === "feedback"
        ? body.type
        : "enquiry";

    const db = getDb();
    const info = db
      .prepare(
        `INSERT INTO enquiries (name, phone, email, type, guests, preferred_date, message, rating, payment_method, payment_ref)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        name,
        (body.phone || "").trim(),
        (body.email || "").trim(),
        type,
        Number(body.guests) || 2,
        (body.preferred_date || "").trim(),
        message,
        body.rating != null ? Math.min(5, Math.max(1, Number(body.rating))) : null,
        (body.payment_method || "pay_at_restaurant").trim(),
        (body.payment_ref || "").trim()
      );

    db.prepare(
      "INSERT INTO analytics_events (event_type, target_id) VALUES (?, ?)"
    ).run("enquiry_submit", type);

    return NextResponse.json(
      { ok: true, id: info.lastInsertRowid },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to submit enquiry." },
      { status: 500 }
    );
  }
}
