import { randomInt } from "node:crypto";
import type { z } from "zod";

import { nextStatuses, type orderInput, type OrderStatus } from "@/lib/orders";

import type { Staff } from "./auth.server";
import type { Db } from "./db.server";
import { AppError } from "./errors.server";

type NewOrder = z.output<typeof orderInput>;
export type OrderSource = "website" | "instagram" | "market";

// No 0/O or 1/I/L, so a reference can be read out loud or copied by hand.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const newReference = () =>
  `KK-${Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;

export async function createOrder(
  db: Db,
  input: NewOrder,
  source: OrderSource,
  staff: Staff | null = null,
): Promise<{ reference: string }> {
  return db.tx(async (tx) => {
    // Prices always come from the database, never from the browser.
    const products = await tx.query<{
      id: number;
      sku: string;
      name: string;
      price: number;
      stock: number;
      made_to_order: boolean;
    }>(
      `SELECT id, sku, name, price, stock, made_to_order
       FROM products WHERE active AND sku = ANY($1::text[])`,
      [input.items.map((item) => item.sku)],
    );
    const bySku = new Map(products.map((product) => [product.sku, product]));

    const reference = newReference();
    const [order] = await tx.query<{ id: number }>(
      `INSERT INTO orders
         (reference, customer_name, contact_method, contact, fulfilment, note, source)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [
        reference,
        input.customerName,
        input.contactMethod,
        input.contact,
        input.fulfilment,
        input.note,
        source,
      ],
    );
    if (!order) throw new Error("Order was not saved");

    for (const item of input.items) {
      const product = bySku.get(item.sku);
      if (!product) {
        throw new AppError(409, "unavailable", "One of those pieces isn't available any more.");
      }
      if (!product.made_to_order && product.stock < item.quantity) {
        throw new AppError(
          409,
          "sold_out",
          product.stock === 0
            ? `${product.name} is sold out.`
            : `Only ${product.stock} of ${product.name} left.`,
        );
      }
      await tx.query(
        "INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ($1, $2, $3, $4)",
        [order.id, product.id, item.quantity, product.price],
      );
    }
    await tx.query(
      "INSERT INTO order_events (order_id, to_status, staff_id) VALUES ($1, 'new', $2)",
      [order.id, staff?.id ?? null],
    );
    return { reference };
  });
}

/** What a customer sees with their reference. Leaves out names, contacts and notes. */
export async function trackOrder(db: Db, reference: string) {
  const [order] = await db.query<{ id: number; status: OrderStatus; created_at: Date }>(
    "SELECT id, status, created_at FROM orders WHERE reference = $1",
    [reference.trim().toUpperCase()],
  );
  if (!order) {
    throw new AppError(404, "not_found", "We can't find that reference. Check it and try again.");
  }
  const items = await db.query<{ name: string; quantity: number }>(
    `SELECT p.name, i.quantity FROM order_items i JOIN products p ON p.id = i.product_id
     WHERE i.order_id = $1 ORDER BY p.name`,
    [order.id],
  );
  return { status: order.status, placedAt: order.created_at, items };
}

/**
 * Moves an order along. Pieces leave stock when an order is set aside as "ready", and come
 * back if a ready order is cancelled. The order and stock change together or not at all.
 */
export async function changeStatus(
  db: Db,
  staff: Staff,
  orderId: number,
  to: OrderStatus,
): Promise<{ status: OrderStatus }> {
  return db.tx(async (tx) => {
    const [order] = await tx.query<{ status: OrderStatus }>(
      "SELECT status FROM orders WHERE id = $1 FOR UPDATE",
      [orderId],
    );
    if (!order) throw new AppError(404, "not_found", "That order doesn't exist.");
    if (!nextStatuses[order.status].includes(to)) {
      throw new AppError(409, "bad_move", `An order that is ${order.status} can't become ${to}.`);
    }

    const takesStock = to === "ready";
    const returnsStock = to === "cancelled" && order.status === "ready";
    if (takesStock || returnsStock) {
      // Locked in id order, so two orders sharing pieces can't block each other forever.
      const items = await tx.query<{
        product_id: number;
        quantity: number;
        name: string;
        stock: number;
      }>(
        `SELECT i.product_id, i.quantity, p.name, p.stock
         FROM order_items i JOIN products p ON p.id = i.product_id
         WHERE i.order_id = $1 ORDER BY p.id FOR UPDATE OF p`,
        [orderId],
      );
      const short = items.filter((item) => takesStock && item.stock < item.quantity);
      if (short.length > 0) {
        const list = short
          .map((item) => `${item.name} (need ${item.quantity}, have ${item.stock})`)
          .join(", ");
        throw new AppError(409, "not_enough_stock", `Not enough stock yet: ${list}.`);
      }
      for (const item of items) {
        const change = takesStock ? -item.quantity : item.quantity;
        await tx.query("UPDATE products SET stock = stock + $2 WHERE id = $1", [
          item.product_id,
          change,
        ]);
        await tx.query(
          `INSERT INTO stock_movements (product_id, change, reason, order_id, staff_id)
           VALUES ($1, $2, $3, $4, $5)`,
          [item.product_id, change, takesStock ? "order" : "returned", orderId, staff.id],
        );
      }
    }

    await tx.query(
      `UPDATE orders SET status = $2::text,
         completed_at = CASE WHEN $2::text = 'completed' THEN now() END
       WHERE id = $1`,
      [orderId, to],
    );
    await tx.query(
      "INSERT INTO order_events (order_id, from_status, to_status, staff_id) VALUES ($1, $2, $3, $4)",
      [orderId, order.status, to, staff.id],
    );
    return { status: to };
  });
}

export const PAGE_SIZE = 20;

export type OrderRow = {
  id: number;
  reference: string;
  customer_name: string;
  contact_method: string;
  contact: string;
  fulfilment: string;
  note: string;
  source: string;
  status: OrderStatus;
  created_at: Date;
  total: number;
  items: { name: string; quantity: number }[];
};

export async function listOrders(
  db: Db,
  filter: { status?: OrderStatus | undefined; search: string; page: number },
): Promise<{ orders: OrderRow[]; total: number }> {
  const where = `($1::text IS NULL OR o.status = $1)
    AND ($2 = '' OR strpos(lower(o.reference || ' ' || o.customer_name || ' ' || o.contact), $2) > 0)`;
  const params = [filter.status ?? null, filter.search.trim().toLowerCase()];
  const [count] = await db.query<{ total: number }>(
    `SELECT count(*)::int AS total FROM orders o WHERE ${where}`,
    params,
  );
  const orders = await db.query<OrderRow>(
    `SELECT o.id, o.reference, o.customer_name, o.contact_method, o.contact, o.fulfilment,
            o.note, o.source, o.status, o.created_at, t.total,
            (SELECT json_agg(json_build_object('name', p.name, 'quantity', i.quantity) ORDER BY p.name)
             FROM order_items i JOIN products p ON p.id = i.product_id
             WHERE i.order_id = o.id) AS items
     FROM orders o JOIN order_totals t ON t.order_id = o.id
     WHERE ${where}
     ORDER BY o.created_at DESC, o.id DESC
     LIMIT ${PAGE_SIZE} OFFSET $3`,
    [...params, (filter.page - 1) * PAGE_SIZE],
  );
  return { orders, total: count?.total ?? 0 };
}
