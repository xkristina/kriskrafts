// Adds a studio sign-in, or resets its password and role. The password is typed in, never passed
// as an argument, so it doesn't end up in the terminal history.
// Usage: DATABASE_URL=... bun run staff:add <username> <owner|helper>
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import pg from "pg";

import { hashPassword } from "../src/backend/auth.server";
import { fromPool } from "../src/backend/db.server";

const [username, role] = process.argv.slice(2);
const url = process.env["DATABASE_URL"];
if (!url) throw new Error("Set DATABASE_URL first.");
if (!username || (role !== "owner" && role !== "helper")) {
  throw new Error("Usage: bun run staff:add <username> <owner|helper>");
}

process.stdout.write("Password (at least 12 characters, hidden as you type): ");
const hidden = new Writable({ write: (_chunk, _encoding, done) => done() });
const prompt = createInterface({
  input: process.stdin,
  output: hidden,
  terminal: Boolean(process.stdin.isTTY),
});
const password = await new Promise<string>((resolve) => prompt.once("line", resolve));
prompt.close();
console.log();
if (password.length < 12) throw new Error("Use at least 12 characters.");

const pool = new pg.Pool({ connectionString: url, max: 1 });
try {
  await fromPool(pool).tx(async (db) => {
    const [staff] = await db.query<{ id: number }>(
      `INSERT INTO staff (username, password_hash, role) VALUES ($1, $2, $3)
       ON CONFLICT (username) DO UPDATE
         SET password_hash = excluded.password_hash, role = excluded.role, active = true
       RETURNING id`,
      [username.trim().toLowerCase(), await hashPassword(password), role],
    );
    // A new password signs that person out everywhere.
    await db.query("DELETE FROM sessions WHERE staff_id = $1", [staff?.id]);
  });
  console.log(`Saved ${username} as ${role}`);
} finally {
  await pool.end();
}
