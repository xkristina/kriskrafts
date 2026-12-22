import type { Pool, PoolClient } from "pg";

export type Row = Record<string, unknown>;

/** The small part of a Postgres client the services need, so tests can swap the engine. */
export type Db = {
  query: <T = Row>(sql: string, params?: unknown[]) => Promise<T[]>;
  /** Runs `work` in one transaction: everything is saved, or nothing is. */
  tx: <T>(work: (db: Db) => Promise<T>) => Promise<T>;
};

export class DatabaseNotConfigured extends Error {}

function fromClient(client: PoolClient): Db {
  const db: Db = {
    query: async (sql, params = []) => (await client.query(sql, params)).rows as never,
    tx: (work) => work(db),
  };
  return db;
}

export function fromPool(pool: Pool): Db {
  return {
    query: async (sql, params = []) => (await pool.query(sql, params)).rows as never,
    tx: async (work) => {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const result = await work(fromClient(client));
        await client.query("COMMIT");
        return result;
      } catch (error) {
        await client.query("ROLLBACK").catch(() => {});
        throw error;
      } finally {
        client.release();
      }
    },
  };
}

async function connect(): Promise<Db> {
  const url = process.env["DATABASE_URL"];
  if (url) {
    const { default: pg } = await import("pg");
    // Serverless hosting runs many small copies of the app, so each keeps few connections.
    const pool = new pg.Pool({ connectionString: url, max: 3, idleTimeoutMillis: 10_000 });
    pool.on("error", (error) => console.error("Idle database connection failed", error));
    return fromPool(pool);
  }
  // `bun run dev` with no database: a throwaway one with made-up orders. Never in production.
  if (import.meta.env.DEV) return (await import("./demo.server")).createDemoDb();
  throw new DatabaseNotConfigured();
}

let connection: Promise<Db> | undefined;

export function getDb(): Promise<Db> {
  connection ??= connect().catch((error) => {
    connection = undefined;
    throw error;
  });
  return connection;
}
