import type { Db } from "./db.server";

export type SalesReport = {
  summary: { orders: number; revenue: number; pieces: number; average: number };
  byMonth: { month: string; orders: number; revenue: number }[];
  topProducts: { name: string; category: string; pieces: number; revenue: number }[];
  bySource: { source: string; orders: number; revenue: number }[];
  lowStock: { name: string; stock: number; needed: number }[];
};

// Dates are whole days in Jamaica, and a sale counts on the day it was completed.
const inRange = `o.status = 'completed'
  AND (o.completed_at AT TIME ZONE 'America/Jamaica')::date BETWEEN $1::date AND $2::date`;

export async function salesReport(db: Db, from: string, to: string): Promise<SalesReport> {
  const range = [from, to];
  const [summary] = await db.query<SalesReport["summary"]>(
    `SELECT count(*)::int AS orders, coalesce(sum(t.total), 0)::int AS revenue,
            coalesce(sum(t.pieces), 0)::int AS pieces, coalesce(round(avg(t.total)), 0)::int AS average
     FROM orders o JOIN order_totals t ON t.order_id = o.id WHERE ${inRange}`,
    range,
  );
  const byMonth = await db.query<SalesReport["byMonth"][number]>(
    `SELECT to_char(o.completed_at AT TIME ZONE 'America/Jamaica', 'YYYY-MM') AS month,
            count(*)::int AS orders, sum(t.total)::int AS revenue
     FROM orders o JOIN order_totals t ON t.order_id = o.id WHERE ${inRange}
     GROUP BY 1 ORDER BY 1`,
    range,
  );
  const topProducts = await db.query<SalesReport["topProducts"][number]>(
    `SELECT p.name, p.category, sum(i.quantity)::int AS pieces,
            sum(i.quantity * i.unit_price)::int AS revenue
     FROM orders o JOIN order_items i ON i.order_id = o.id JOIN products p ON p.id = i.product_id
     WHERE ${inRange}
     GROUP BY p.id ORDER BY revenue DESC, p.name LIMIT 10`,
    range,
  );
  const bySource = await db.query<SalesReport["bySource"][number]>(
    `SELECT o.source, count(*)::int AS orders, sum(t.total)::int AS revenue
     FROM orders o JOIN order_totals t ON t.order_id = o.id WHERE ${inRange}
     GROUP BY o.source ORDER BY revenue DESC`,
    range,
  );
  // "Needed" is what open orders still have to take from stock. One-of-a-kind pieces can't be
  // made again, so they only show up when an order is waiting on one.
  const lowStock = await db.query<SalesReport["lowStock"][number]>(
    `WITH open_items AS (
       SELECT i.product_id, sum(i.quantity)::int AS needed
       FROM order_items i JOIN orders o ON o.id = i.order_id
       WHERE o.status IN ('new', 'confirmed') GROUP BY i.product_id
     )
     SELECT p.name, p.stock, coalesce(n.needed, 0) AS needed
     FROM products p LEFT JOIN open_items n ON n.product_id = p.id
     WHERE p.active
       AND ((p.made_to_order AND p.stock <= p.low_stock_at) OR p.stock < coalesce(n.needed, 0))
     ORDER BY p.stock - coalesce(n.needed, 0), p.name`,
  );
  return {
    summary: summary ?? { orders: 0, revenue: 0, pieces: 0, average: 0 },
    byMonth,
    topProducts,
    bySource,
    lowStock,
  };
}

/** Quotes a CSV cell, and stops spreadsheets running a customer's text as a formula. */
export function csvCell(value: string | number): string {
  const text = String(value);
  const safe = typeof value === "string" && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export async function salesCsv(db: Db, from: string, to: string): Promise<string> {
  const rows = await db.query<Record<string, string | number>>(
    `SELECT to_char(o.completed_at AT TIME ZONE 'America/Jamaica', 'YYYY-MM-DD') AS date,
            o.reference, o.source, p.name AS piece, i.quantity, i.unit_price,
            i.quantity * i.unit_price AS total
     FROM orders o JOIN order_items i ON i.order_id = o.id JOIN products p ON p.id = i.product_id
     WHERE ${inRange} ORDER BY o.completed_at, o.id, p.name`,
    [from, to],
  );
  const columns = ["date", "reference", "source", "piece", "quantity", "unit_price", "total"];
  return [columns, ...rows.map((row) => columns.map((column) => row[column] ?? ""))]
    .map((cells) => cells.map(csvCell).join(","))
    .join("\r\n");
}
