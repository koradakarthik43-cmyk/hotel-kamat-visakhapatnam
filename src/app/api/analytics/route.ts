import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { getAdminSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  ensureSeeded();
  try {
    const body = (await req.json()) as {
      event_type?: string;
      target_id?: string;
    };

    const allowed = new Set([
      "page_view",
      "menu_view",
      "gallery_view",
      "dish_click",
    ]);
    if (!body.event_type || !allowed.has(body.event_type)) {
      return NextResponse.json({ error: "Invalid event" }, { status: 400 });
    }

    const db = getDb();
    db.prepare(
      "INSERT INTO analytics_events (event_type, target_id) VALUES (?, ?)"
    ).run(body.event_type, body.target_id || null);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function GET() {
  ensureSeeded();
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();

  const counts = db
    .prepare(
      `SELECT event_type, COUNT(*) as total
       FROM analytics_events
       GROUP BY event_type`
    )
    .all() as Array<{ event_type: string; total: number }>;

  const totals: Record<string, number> = {
    page_view: 0,
    menu_view: 0,
    gallery_view: 0,
    dish_click: 0,
    enquiry_submit: 0,
  };
  for (const row of counts) {
    totals[row.event_type] = row.total;
  }

  const enquiryCount = (
    db.prepare("SELECT COUNT(*) as c FROM enquiries").get() as { c: number }
  ).c;

  const popularDishes = db
    .prepare(
      `SELECT m.id, m.name_en, m.category, COUNT(a.id) as clicks
       FROM menu_items m
       LEFT JOIN analytics_events a ON a.event_type = 'dish_click' AND a.target_id = CAST(m.id AS TEXT)
       GROUP BY m.id
       ORDER BY clicks DESC, m.is_popular DESC
       LIMIT 6`
    )
    .all() as Array<{
    id: number;
    name_en: string;
    category: string;
    clicks: number;
  }>;

  const dailyTrend = db
    .prepare(
      `SELECT substr(created_at, 1, 10) as day,
              SUM(CASE WHEN event_type = 'page_view' THEN 1 ELSE 0 END) as visitors,
              SUM(CASE WHEN event_type = 'menu_view' THEN 1 ELSE 0 END) as menu_views,
              SUM(CASE WHEN event_type = 'gallery_view' THEN 1 ELSE 0 END) as gallery_views
       FROM analytics_events
       WHERE created_at >= datetime('now', '-7 days')
       GROUP BY day
       ORDER BY day ASC`
    )
    .all() as Array<{
    day: string;
    visitors: number;
    menu_views: number;
    gallery_views: number;
  }>;

  return NextResponse.json({
    totals: {
      visitors: totals.page_view,
      menuViews: totals.menu_view,
      galleryViews: totals.gallery_view,
      enquiries: enquiryCount,
    },
    popularDishes,
    dailyTrend,
  });
}
