import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { findSession, signIn, signOut } from "@/backend/auth.server";
import {
  api,
  json,
  readBody,
  sessionCookie,
  sessionToken,
  visitorKey,
} from "@/backend/http.server";

const login = z.object({
  username: z.string().min(1).max(60),
  password: z.string().min(1).max(200),
});

export const Route = createFileRoute("/api/v1/session")({
  server: {
    handlers: {
      GET: ({ request }) =>
        api(request, async ({ db }) => {
          const staff = await findSession(db, sessionToken(request));
          return json({ staff: staff && { username: staff.username, role: staff.role } });
        }),
      POST: ({ request }) =>
        api(request, async ({ db }) => {
          const { username, password } = await readBody(request, login);
          const session = await signIn(db, username, password, visitorKey(request));
          return json(
            { staff: { username: session.staff.username, role: session.staff.role } },
            200,
            { "set-cookie": sessionCookie(request, session.token, session.maxAge) },
          );
        }),
      DELETE: ({ request }) =>
        api(request, async ({ db }) => {
          await signOut(db, sessionToken(request));
          return json(null, 204, { "set-cookie": sessionCookie(request, "", 0) });
        }),
    },
  },
});
