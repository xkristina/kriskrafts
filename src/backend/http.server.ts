import { createHash } from "node:crypto";
import { ZodError, type z } from "zod";

import { findSession, type Role, type Staff } from "./auth.server";
import { DatabaseNotConfigured, getDb, type Db } from "./db.server";
import { AppError } from "./errors.server";

const COOKIE = "kk_session";

export function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(status === 204 ? null : JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", ...headers },
  });
}

function toResponse(error: unknown): Response {
  if (error instanceof AppError) {
    return json({ error: { code: error.code, message: error.message } }, error.status);
  }
  if (error instanceof ZodError) {
    const issue = error.issues[0];
    return json(
      {
        error: {
          code: "invalid",
          message: issue?.message ?? "Check the form and try again.",
          field: issue?.path.join("."),
        },
      },
      400,
    );
  }
  if (error instanceof DatabaseNotConfigured) {
    return json({ error: { code: "not_set_up", message: "This isn't set up yet." } }, 503);
  }
  console.error(error);
  return json(
    { error: { code: "server_error", message: "Something went wrong on our end." } },
    500,
  );
}

/** Refuses changes sent from another website, on top of the cookie's SameSite rule. */
function assertSameSite(request: Request): void {
  if (request.method === "GET") return;
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && new URL(origin).host !== (host ?? new URL(request.url).host)) {
    throw new AppError(403, "wrong_site", "That request came from another website.");
  }
}

/** Runs one API call and turns any problem into a clear JSON answer. */
export async function api(
  request: Request,
  work: (context: { db: Db }) => Promise<Response>,
): Promise<Response> {
  try {
    assertSameSite(request);
    return await work({ db: await getDb() });
  } catch (error) {
    return toResponse(error);
  }
}

/** Same as `api`, for signed-in staff only. "owner" keeps helpers out. */
export function staffApi(
  request: Request,
  role: Role,
  work: (context: { db: Db; staff: Staff }) => Promise<Response>,
): Promise<Response> {
  return api(request, async ({ db }) => {
    const staff = await findSession(db, sessionToken(request));
    if (!staff) throw new AppError(401, "signed_out", "Please sign in.");
    if (role === "owner" && staff.role !== "owner") {
      throw new AppError(403, "owner_only", "Only the owner can do that.");
    }
    return work({ db, staff });
  });
}

export async function readBody<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<z.output<T>> {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    throw new AppError(400, "invalid", "Send JSON.");
  }
  const text = await request.text();
  if (text.length > 20_000) throw new AppError(400, "invalid", "That's too much text.");
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw new AppError(400, "invalid", "That isn't valid JSON.");
  }
  return schema.parse(body);
}

export function sessionToken(request: Request): string | undefined {
  return request.headers
    .get("cookie")
    ?.split(/;\s*/)
    .find((part) => part.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1);
}

export function sessionCookie(request: Request, token: string, maxAge: number): string {
  const https =
    request.headers.get("x-forwarded-proto") === "https" || request.url.startsWith("https:");
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${https ? "; Secure" : ""}`;
}

/** The visitor's address, hashed so it's never stored as is. */
export function visitorKey(request: Request): string {
  const ip =
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  return createHash("sha256").update(ip).digest("hex").slice(0, 24);
}
