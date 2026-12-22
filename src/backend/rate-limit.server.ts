import type { Db } from "./db.server";
import { AppError } from "./errors.server";

/** Allows `max` tries per `minutes` for one key, counted in the database across all servers. */
export async function limit(db: Db, key: string, max: number, minutes: number): Promise<void> {
  await db.query("DELETE FROM rate_events WHERE at < now() - interval '1 day'");
  await db.query("INSERT INTO rate_events (key) VALUES ($1)", [key]);
  const [row] = await db.query<{ tries: number }>(
    `SELECT count(*)::int AS tries FROM rate_events
     WHERE key = $1 AND at > now() - make_interval(mins => $2)`,
    [key, minutes],
  );
  if ((row?.tries ?? 0) > max) {
    throw new AppError(429, "too_many_tries", "Too many tries. Please wait a bit and try again.");
  }
}
