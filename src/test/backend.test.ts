// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";

import { findSession, hashPassword, signIn, signOut, type Staff } from "@/backend/auth.server";
import type { Db } from "@/backend/db.server";
import { createMemoryDb } from "@/backend/demo.server";
import { changeStatus, createOrder, listOrders, trackOrder } from "@/backend/orders.server";
import { adjustStock, listProducts, syncCatalogue } from "@/backend/products.server";
import { csvCell, salesCsv, salesReport } from "@/backend/reports.server";
import type { CatalogueItem } from "@/lib/catalogue";
import { orderInput } from "@/lib/orders";

const catalogue: CatalogueItem[] = [
  { sku: "gweh", name: "Gweh", category: "Keychains", price: 800, madeToOrder: true, active: true },
  {
    sku: "tote",
    name: "Sunburst",
    category: "Totes",
    price: 3000,
    madeToOrder: false,
    active: true,
  },
  {
    sku: "yaad",
    name: "Yaad",
    category: "Keychains",
    price: 800,
    madeToOrder: true,
    active: false,
  },
];

let db: Db;
let owner: Staff;

const order = (items: { sku: string; quantity: number }[], extra = {}) =>
  orderInput.parse({
    customerName: "Test Person",
    contactMethod: "instagram",
    contact: "@test",
    fulfilment: "pickup",
    items,
    ...extra,
  });

async function place(items: { sku: string; quantity: number }[]) {
  const { reference } = await createOrder(db, order(items), "website");
  const [row] = await db.query<{ id: number }>("SELECT id FROM orders WHERE reference = $1", [
    reference,
  ]);
  return { reference, id: row!.id };
}
const product = async (sku: string) => (await listProducts(db)).find((p) => p.sku === sku)!;
const add = async (sku: string, change: number) =>
  adjustStock(db, owner, (await product(sku)).id, change, "made");

beforeEach(async () => {
  db = await createMemoryDb();
  await syncCatalogue(db, catalogue);
  const [staff] = await db.query<Staff>(
    "INSERT INTO staff (username, password_hash, role) VALUES ('kris', $1, 'owner') RETURNING id, username, role",
    [await hashPassword("a long password")],
  );
  owner = staff!;
});

describe("placing an order", () => {
  it("TC-01 saves it with prices from the database", async () => {
    await place([{ sku: "gweh", quantity: 3 }]);
    const { orders, total } = await listOrders(db, { search: "", page: 1 });
    expect(total).toBe(1);
    expect(orders[0]).toMatchObject({ total: 2400, status: "new", source: "website" });
  });

  it("TC-02 refuses pieces that aren't for sale, and saves nothing", async () => {
    await expect(
      place([
        { sku: "gweh", quantity: 1 },
        { sku: "yaad", quantity: 1 },
      ]),
    ).rejects.toMatchObject({ code: "unavailable" });
    expect((await listOrders(db, { search: "", page: 1 })).total).toBe(0);
  });

  it("TC-03 refuses a one-of-a-kind piece that is sold out", async () => {
    await expect(place([{ sku: "tote", quantity: 1 }])).rejects.toMatchObject({ code: "sold_out" });
    await add("tote", 1);
    await expect(place([{ sku: "tote", quantity: 1 }])).resolves.toBeTruthy();
  });

  it("TC-04 keeps the old price on old orders when a price changes", async () => {
    await place([{ sku: "gweh", quantity: 1 }]);
    await syncCatalogue(
      db,
      catalogue.map((item) => ({ ...item, price: 5000 })),
    );
    expect((await listOrders(db, { search: "", page: 1 })).orders[0]?.total).toBe(800);
  });

  it("TC-05 checks the form", () => {
    expect(() => order([])).toThrow(/at least one/);
    expect(() => order([{ sku: "gweh", quantity: 0 }])).toThrow();
    expect(() => order([{ sku: "gweh", quantity: 1.5 }])).toThrow();
    expect(() =>
      order([
        { sku: "gweh", quantity: 1 },
        { sku: "gweh", quantity: 1 },
      ]),
    ).toThrow(/once/);
    expect(() =>
      order([{ sku: "gweh", quantity: 1 }], { contactMethod: "email", contact: "nope" }),
    ).toThrow(/valid email/);
  });
});

describe("moving an order along", () => {
  it("TC-06 takes stock when ready, not before", async () => {
    await add("gweh", 5);
    const { id } = await place([{ sku: "gweh", quantity: 2 }]);
    await changeStatus(db, owner, id, "confirmed");
    expect((await product("gweh")).stock).toBe(5);
    await changeStatus(db, owner, id, "ready");
    expect((await product("gweh")).stock).toBe(3);
  });

  it("TC-07 changes nothing when any piece is short", async () => {
    await add("gweh", 5);
    await add("tote", 1);
    const { id } = await place([
      { sku: "gweh", quantity: 2 },
      { sku: "tote", quantity: 1 },
    ]);
    await add("tote", -1);
    await changeStatus(db, owner, id, "confirmed");
    await expect(changeStatus(db, owner, id, "ready")).rejects.toMatchObject({
      code: "not_enough_stock",
    });
    expect((await product("gweh")).stock).toBe(5);
    expect((await listOrders(db, { search: "", page: 1 })).orders[0]?.status).toBe("confirmed");
  });

  it("TC-08 returns stock when a ready order is cancelled", async () => {
    await add("gweh", 2);
    const { id } = await place([{ sku: "gweh", quantity: 2 }]);
    for (const status of ["confirmed", "ready", "cancelled"] as const) {
      await changeStatus(db, owner, id, status);
    }
    expect((await product("gweh")).stock).toBe(2);
  });

  it("TC-09 refuses skipped steps and finished orders", async () => {
    const { id } = await place([{ sku: "gweh", quantity: 1 }]);
    await expect(changeStatus(db, owner, id, "completed")).rejects.toMatchObject({
      code: "bad_move",
    });
    await changeStatus(db, owner, id, "cancelled");
    await expect(changeStatus(db, owner, id, "confirmed")).rejects.toMatchObject({
      code: "bad_move",
    });
  });

  it("TC-10 keeps stock equal to the sum of its movements", async () => {
    await add("gweh", 6);
    const { id } = await place([{ sku: "gweh", quantity: 2 }]);
    await changeStatus(db, owner, id, "confirmed");
    await changeStatus(db, owner, id, "ready");
    const [row] = await db.query<{ sum: number }>(
      "SELECT sum(change)::int AS sum FROM stock_movements",
    );
    expect(row?.sum).toBe((await product("gweh")).stock);
  });

  it("TC-11 never lets stock go below zero", async () => {
    await expect(add("gweh", -1)).rejects.toMatchObject({ code: "not_enough_stock" });
    await expect(db.query("UPDATE products SET stock = -1")).rejects.toThrow();
  });
});

describe("looking up orders", () => {
  it("TC-12 shows customers the status without personal details", async () => {
    const { reference } = await place([{ sku: "gweh", quantity: 1 }]);
    const found = await trackOrder(db, ` ${reference.toLowerCase()} `);
    expect(found.items).toEqual([{ name: "Gweh", quantity: 1 }]);
    expect(JSON.stringify(found)).not.toContain("Test Person");
    await expect(trackOrder(db, "KK-NOPE")).rejects.toMatchObject({ status: 404 });
  });

  it("TC-13 treats search text as text, not SQL or wildcards", async () => {
    await place([{ sku: "gweh", quantity: 1 }]);
    const find = async (search: string) => (await listOrders(db, { search, page: 1 })).total;
    expect(await find("test per")).toBe(1);
    expect(await find("%")).toBe(0);
    expect(await find("' OR 1=1 --")).toBe(0);
  });
});

describe("signing in", () => {
  it("TC-14 works with the right password and ends on sign out", async () => {
    const { token } = await signIn(db, " Kris ", "a long password", "ip");
    expect(await findSession(db, token)).toMatchObject({ username: "kris", role: "owner" });
    const [row] = await db.query<{ token_hash: string }>("SELECT token_hash FROM sessions");
    expect(row?.token_hash).not.toBe(token);
    await signOut(db, token);
    expect(await findSession(db, token)).toBeNull();
  });

  it("TC-15 refuses expired sessions and switched-off staff", async () => {
    const { token } = await signIn(db, "kris", "a long password", "ip");
    await db.query("UPDATE staff SET active = false");
    expect(await findSession(db, token)).toBeNull();
    await db.query("UPDATE staff SET active = true");
    await db.query("UPDATE sessions SET expires_at = now() - interval '1 minute'");
    expect(await findSession(db, token)).toBeNull();
  });

  it("TC-16 gives the same answer for a wrong name or password, then slows down", async () => {
    await expect(signIn(db, "nobody", "x", "ip")).rejects.toMatchObject({ code: "wrong_login" });
    for (let n = 0; n < 8; n++) {
      await expect(signIn(db, "kris", "x", "ip")).rejects.toMatchObject({ code: "wrong_login" });
    }
    await expect(signIn(db, "kris", "a long password", "ip")).rejects.toMatchObject({
      status: 429,
    });
  });
});

describe("reports", () => {
  async function sell(quantity: number, completedAt: string) {
    await add("gweh", quantity);
    const { id } = await place([{ sku: "gweh", quantity }]);
    for (const status of ["confirmed", "ready", "completed"] as const) {
      await changeStatus(db, owner, id, status);
    }
    await db.query("UPDATE orders SET completed_at = $2 WHERE id = $1", [id, completedAt]);
  }

  it("TC-17 counts completed orders only, on the Jamaican day", async () => {
    await sell(1, "2026-12-01T04:30:00Z"); // still 30 November in Jamaica
    await sell(2, "2026-12-01T05:30:00Z");
    await place([{ sku: "gweh", quantity: 9 }]);
    const report = await salesReport(db, "2026-12-01", "2026-12-31");
    expect(report.summary).toEqual({ orders: 1, revenue: 1600, pieces: 2, average: 1600 });
    expect(report.byMonth).toEqual([{ month: "2026-12", orders: 1, revenue: 1600 }]);
    expect(report.lowStock.find((row) => row.name === "Gweh")).toMatchObject({ needed: 9 });
    // The tote is out of stock, but it can't be made again.
    expect(report.lowStock.map((row) => row.name)).toEqual(["Gweh"]);
  });

  it("TC-18 has zeros, not blanks, when nothing sold", async () => {
    const { summary } = await salesReport(db, "2020-01-01", "2020-01-31");
    expect(summary).toEqual({ orders: 0, revenue: 0, pieces: 0, average: 0 });
  });

  it("TC-19 exports CSV that spreadsheets can't run as formulas", async () => {
    await sell(1, "2026-12-05T15:00:00Z");
    const lines = (await salesCsv(db, "2026-12-01", "2026-12-31")).split("\r\n");
    expect(lines).toHaveLength(2);
    expect(lines[1]).toMatch(/^2026-12-05,KK-.{8},website,Gweh,1,800,800$/);
    expect(csvCell('=SUM("a")')).toBe('"\'=SUM(""a"")"');
  });
});
