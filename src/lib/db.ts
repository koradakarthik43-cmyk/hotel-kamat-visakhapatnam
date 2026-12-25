import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import fs from "node:fs";

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "hotel-kamat.db");

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  dbInstance = new DatabaseSync(DB_PATH);
  dbInstance.exec("PRAGMA journal_mode = WAL;");
  dbInstance.exec("PRAGMA foreign_keys = ON;");

  dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name_en TEXT NOT NULL,
      name_te TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      description_en TEXT NOT NULL DEFAULT '',
      description_te TEXT NOT NULL DEFAULT '',
      price_label TEXT NOT NULL DEFAULT 'Price to be confirmed',
      is_veg INTEGER NOT NULL DEFAULT 0,
      is_popular INTEGER NOT NULL DEFAULT 0,
      is_available INTEGER NOT NULL DEFAULT 1,
      image_url TEXT NOT NULL DEFAULT '',
      image_verified INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS gallery_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title_en TEXT NOT NULL,
      title_te TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      description_en TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL,
      is_verified_authentic INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      type TEXT NOT NULL DEFAULT 'enquiry',
      guests INTEGER NOT NULL DEFAULT 2,
      preferred_date TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      rating INTEGER,
      payment_method TEXT NOT NULL DEFAULT 'pay_at_restaurant',
      payment_ref TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'new',
      is_approved_public INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL DEFAULT '',
      landmark TEXT NOT NULL DEFAULT '',
      order_type TEXT NOT NULL DEFAULT 'delivery',
      items_json TEXT NOT NULL,
      subtotal_text TEXT NOT NULL DEFAULT '',
      payment_method TEXT NOT NULL DEFAULT 'cod',
      payment_ref TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending_confirmation',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS analytics_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      target_id TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'owner',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Safe migrations for existing DBs
  const eqCols = dbInstance
    .prepare("PRAGMA table_info(enquiries)")
    .all() as Array<{ name: string }>;
  const colNames = new Set(eqCols.map((c) => c.name));
  if (!colNames.has("payment_method")) {
    dbInstance.exec(
      "ALTER TABLE enquiries ADD COLUMN payment_method TEXT NOT NULL DEFAULT 'pay_at_restaurant';"
    );
  }
  if (!colNames.has("payment_ref")) {
    dbInstance.exec(
      "ALTER TABLE enquiries ADD COLUMN payment_ref TEXT NOT NULL DEFAULT '';"
    );
  }

  return dbInstance;
}
