import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { getAdminSession } from "@/lib/auth";
import type { OrderCartItem } from "@/lib/types";

export async function GET() {
  ensureSeeded();
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = getDb();
  const items = db
    .prepare("SELECT * FROM orders ORDER BY id DESC")
    .all()
    .map((r) => ({ ...r }));
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  ensureSeeded();
  try {
    const body = (await req.json()) as {
      customer_name?: string;
      phone?: string;
      address?: string;
      landmark?: string;
      order_type?: "delivery" | "pickup";
      items?: OrderCartItem[];
      subtotal_text?: string;
      payment_method?: "cod" | "phonepe_qr";
      payment_ref?: string;
      notes?: string;
    };

    const customerName = (body.customer_name || "").trim();
    const phone = (body.phone || "").trim();
    const orderType = body.order_type === "pickup" ? "pickup" : "delivery";
    const address = (body.address || "").trim();
    const items = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !phone) {
      return NextResponse.json(
        { error: "Full name and phone number are required." },
        { status: 400 }
      );
    }

    if (orderType === "delivery" && !address) {
      return NextResponse.json(
        { error: "Delivery address is required for home delivery." },
        { status: 400 }
      );
    }

    if (items.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    const paymentMethod =
      body.payment_method === "phonepe_qr" ? "phonepe_qr" : "cod";

    const db = getDb();
    const info = db
      .prepare(
        `INSERT INTO orders (
          customer_name, phone, address, landmark, order_type,
          items_json, subtotal_text, payment_method, payment_ref, notes, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_confirmation')`
      )
      .run(
        customerName,
        phone,
        address,
        (body.landmark || "").trim(),
        orderType,
        JSON.stringify(items),
        (body.subtotal_text || "").trim(),
        paymentMethod,
        (body.payment_ref || "").trim(),
        (body.notes || "").trim()
      );

    db.prepare(
      "INSERT INTO analytics_events (event_type, target_id) VALUES (?, ?)"
    ).run("enquiry_submit", "order");

    return NextResponse.json(
      {
        ok: true,
        orderId: info.lastInsertRowid,
        orderCode: `HK-${1000 + Number(info.lastInsertRowid)}`,
        status: "pending_confirmation",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to place order." },
      { status: 500 }
    );
  }
}
