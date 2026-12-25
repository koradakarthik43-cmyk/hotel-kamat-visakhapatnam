import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  ensureSeeded();
  const db = getDb();
  const rows = db.prepare("SELECT key, value FROM site_settings").all() as Array<{
    key: string;
    value: string;
  }>;
  const settings: Record<string, string> = {};
  for (const r of rows) {
    settings[r.key] = r.value;
  }
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  ensureSeeded();
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Record<string, string>;
    const db = getDb();
    const upsert = db.prepare(
      "INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
    );

    for (const [k, v] of Object.entries(body)) {
      if (typeof v === "string") {
        upsert.run(k, v);
      }
    }

    const rows = db.prepare("SELECT key, value FROM site_settings").all() as Array<{
      key: string;
      value: string;
    }>;
    const settings: Record<string, string> = {};
    for (const r of rows) {
      settings[r.key] = r.value;
    }
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json(
      { error: "Failed to update settings." },
      { status: 500 }
    );
  }
}
