// Creates or updates the tables, then copies products and prices from src/content/shop.ts.
// Safe to run again. Usage: DATABASE_URL=... bun run db:setup
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import pg from "pg";

import { fromPool } from "../src/backend/db.server";
import { syncCatalogue } from "../src/backend/products.server";
import { buildCatalogue } from "../src/lib/catalogue";

const url = process.env["DATABASE_URL"];
if (!url) throw new Error("Set DATABASE_URL first.");
const pool = new pg.Pool({ connectionString: url, max: 1 });
const db = fromPool(pool);

try {
  await db.query(
    "CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())",
  );
  const done = new Set(
    (await db.query<{ name: string }>("SELECT name FROM schema_migrations")).map((row) => row.name),
  );
  const folder = path.join(import.meta.dirname, "../db/migrations");
  for (const name of readdirSync(folder)
    .filter((file) => file.endsWith(".sql"))
    .sort()) {
    if (done.has(name)) continue;
    await db.tx(async (tx) => {
      await tx.query(readFileSync(path.join(folder, name), "utf8"));
      await tx.query("INSERT INTO schema_migrations (name) VALUES ($1)", [name]);
    });
    console.log(`Applied ${name}`);
  }
  const items = buildCatalogue();
  await syncCatalogue(db, items);
  console.log(`Synced ${items.length} products`);
} finally {
  await pool.end();
}
