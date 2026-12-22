import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

import type { Db } from "./db.server";
import { AppError } from "./errors.server";
import { limit } from "./rate-limit.server";

export type Role = "owner" | "helper";
export type Staff = { id: number; username: string; role: Role };

const SESSION_HOURS = 12;
const KEY_BYTES = 64;

function derive(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(password, salt, KEY_BYTES, { N: 2 ** 15, r: 8, p: 1, maxmem: 2 ** 26 }, (error, key) =>
      error ? reject(error) : resolve(key),
    ),
  );
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await derive(password, salt)).toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt = "", key = ""] = stored.split(":");
  const expected = Buffer.from(key, "hex");
  const actual = await derive(password, Buffer.from(salt, "hex"));
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

// Checked when the username doesn't exist, so both cases take the same time.
let decoy: Promise<string> | undefined;

export async function signIn(db: Db, username: string, password: string, ip: string) {
  const name = username.trim().toLowerCase();
  await limit(db, `login:${name}:${ip}`, 8, 15);

  const [staff] = await db.query<Staff & { password_hash: string }>(
    "SELECT id, username, role, password_hash FROM staff WHERE username = $1 AND active",
    [name],
  );
  decoy ??= hashPassword(randomBytes(16).toString("hex"));
  const matches = await verifyPassword(password, staff?.password_hash ?? (await decoy));
  if (!staff || !matches) {
    throw new AppError(401, "wrong_login", "That username or password isn't right.");
  }

  const token = randomBytes(32).toString("base64url");
  await db.query("DELETE FROM sessions WHERE expires_at < now()");
  await db.query(
    "INSERT INTO sessions (token_hash, staff_id, expires_at) VALUES ($1, $2, now() + make_interval(hours => $3))",
    [hashToken(token), staff.id, SESSION_HOURS],
  );
  return {
    token,
    maxAge: SESSION_HOURS * 3600,
    staff: { id: staff.id, username: staff.username, role: staff.role } satisfies Staff,
  };
}

export async function findSession(db: Db, token: string | undefined): Promise<Staff | null> {
  if (!token) return null;
  const [staff] = await db.query<Staff>(
    `SELECT s.id, s.username, s.role
     FROM sessions JOIN staff s ON s.id = sessions.staff_id
     WHERE token_hash = $1 AND expires_at > now() AND s.active`,
    [hashToken(token)],
  );
  return staff ?? null;
}

export async function signOut(db: Db, token: string | undefined): Promise<void> {
  if (token) await db.query("DELETE FROM sessions WHERE token_hash = $1", [hashToken(token)]);
}
