import type { CatalogueItem } from "@/lib/catalogue";
import type { stockReasons } from "@/lib/orders";

import type { Staff } from "./auth.server";
import type { Db } from "./db.server";
import { AppError } from "./errors.server";

export type ProductRow = {
  id: number;
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  low_stock_at: number;
  made_to_order: boolean;
  active: boolean;
};

/** Copies names and prices from src/content/shop.ts. Stock counts are left alone. */
export async function syncCatalogue(db: Db, items: CatalogueItem[]): Promise<void> {
  await db.tx(async (tx) => {
    for (const item of items) {
      await tx.query(
        `INSERT INTO products (sku, name, category, price, made_to_order, active)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (sku) DO UPDATE SET
           name = excluded.name, category = excluded.category, price = excluded.price,
           made_to_order = excluded.made_to_order, active = excluded.active`,
        [item.sku, item.name, item.category, item.price, item.madeToOrder, item.active],
      );
    }
    // Pieces taken off the site are switched off, not deleted: old orders still refer to them.
    await tx.query("UPDATE products SET active = false WHERE NOT (sku = ANY($1::text[]))", [
      items.map((item) => item.sku),
    ]);
  });
}

export function listProducts(db: Db): Promise<ProductRow[]> {
  return db.query<ProductRow>(
    `SELECT id, sku, name, category, price, stock, low_stock_at, made_to_order, active
     FROM products WHERE active OR stock > 0 ORDER BY category, name`,
  );
}

export async function adjustStock(
  db: Db,
  staff: Staff,
  productId: number,
  change: number,
  reason: (typeof stockReasons)[number],
): Promise<{ stock: number }> {
  return db.tx(async (tx) => {
    const [product] = await tx.query<{ name: string; stock: number }>(
      "SELECT name, stock FROM products WHERE id = $1 FOR UPDATE",
      [productId],
    );
    if (!product) throw new AppError(404, "not_found", "That piece doesn't exist.");
    if (product.stock + change < 0) {
      throw new AppError(409, "not_enough_stock", `There are only ${product.stock} in stock.`);
    }
    await tx.query("UPDATE products SET stock = stock + $2 WHERE id = $1", [productId, change]);
    await tx.query(
      "INSERT INTO stock_movements (product_id, change, reason, staff_id) VALUES ($1, $2, $3, $4)",
      [productId, change, reason, staff.id],
    );
    return { stock: product.stock + change };
  });
}
