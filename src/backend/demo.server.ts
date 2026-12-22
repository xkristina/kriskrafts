import { PGlite } from "@electric-sql/pglite";

import { buildCatalogue } from "@/lib/catalogue";
import { orderInput, type OrderInput, type OrderStatus } from "@/lib/orders";

import { hashPassword, type Staff } from "./auth.server";
import type { Db } from "./db.server";
import { changeStatus, createOrder, type OrderSource } from "./orders.server";
import { adjustStock, listProducts, syncCatalogue } from "./products.server";

const migrations = import.meta.glob<string>("../../db/migrations/*.sql", {
  query: "?raw",
  import: "default",
  eager: true,
});

/** A real Postgres engine running in memory. Used by the tests and by local development. */
export async function createMemoryDb(): Promise<Db> {
  const lite = new PGlite();
  for (const file of Object.keys(migrations).sort()) await lite.exec(migrations[file] ?? "");
  return {
    query: async (sql, params = []) => (await lite.query(sql, params)).rows as never,
    tx: (work) =>
      lite.transaction((tx) => {
        const inner: Db = {
          query: async (sql, params = []) => (await tx.query(sql, params)).rows as never,
          tx: (nested) => nested(inner),
        };
        return work(inner);
      }) as never,
  };
}

/** Local-only sign-ins. This file is left out of the production build. */
export const demoLogins = [
  { username: "owner", password: "demo-owner", role: "owner" },
  { username: "helper", password: "demo-helper", role: "helper" },
] as const;

const people: [string, OrderInput["contactMethod"], string][] = [
  ["Sample Customer A", "instagram", "@sample.a"],
  ["Sample Customer B", "whatsapp", "876-555-0101"],
  ["Sample Customer C", "email", "c@example.com"],
  ["Sample Customer D", "instagram", "@sample.d"],
];

/** The memory database, filled with made-up stock and orders so every screen has something in it. */
export async function createDemoDb(): Promise<Db> {
  const db = await createMemoryDb();
  await syncCatalogue(db, buildCatalogue());
  let owner: Staff | undefined;
  for (const login of demoLogins) {
    const [staff] = await db.query<Staff>(
      `INSERT INTO staff (username, password_hash, role) VALUES ($1, $2, $3)
       RETURNING id, username, role`,
      [login.username, await hashPassword(login.password), login.role],
    );
    owner ??= staff;
  }
  if (!owner) throw new Error("Demo staff were not created");

  const products = (await listProducts(db)).filter((product) => product.active);
  for (const [index, product] of products.entries()) {
    await adjustStock(db, owner, product.id, product.made_to_order ? 14 + (index % 5) : 1, "made");
  }

  const printed = products.filter((product) => product.made_to_order);
  const paths: OrderStatus[][] = [
    ["confirmed", "ready", "completed"],
    ["confirmed", "ready", "completed"],
    ["confirmed", "ready", "completed"],
    ["confirmed", "ready"],
    ["confirmed"],
    [],
    ["cancelled"],
  ];
  const sources: OrderSource[] = ["website", "instagram", "market"];
  for (let n = 0; n < 28; n++) {
    const [customerName, contactMethod, contact] = people[n % people.length]!;
    const first = printed[(n * 5) % printed.length]!;
    const second = printed[(n * 3 + 1) % printed.length]!;
    const items = [{ sku: first.sku, quantity: 1 + (n % 3) }];
    if (second.sku !== first.sku) items.push({ sku: second.sku, quantity: 1 });
    const input = orderInput.parse({
      customerName,
      contactMethod,
      contact,
      fulfilment: n % 3 === 0 ? "delivery" : "pickup",
      note: n % 6 === 0 ? "It's a gift, could you wrap it?" : "",
      items,
    });
    const { reference } = await createOrder(db, input, sources[n % 3]!);
    const [order] = await db.query<{ id: number }>("SELECT id FROM orders WHERE reference = $1", [
      reference,
    ]);
    for (const status of paths[n % paths.length]!) {
      await changeStatus(db, owner, order!.id, status);
    }
    await db.query(
      `UPDATE orders SET created_at = now() - make_interval(days => $2),
         completed_at = completed_at - make_interval(days => $2) WHERE id = $1`,
      [order!.id, (27 - n) * 3],
    );
  }
  return db;
}
