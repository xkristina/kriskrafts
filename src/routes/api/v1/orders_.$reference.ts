import { createFileRoute } from "@tanstack/react-router";

import { api, json, visitorKey } from "@/backend/http.server";
import { trackOrder } from "@/backend/orders.server";
import { limit } from "@/backend/rate-limit.server";

export const Route = createFileRoute("/api/v1/orders_/$reference")({
  server: {
    handlers: {
      GET: ({ request, params }) =>
        api(request, async ({ db }) => {
          await limit(db, `track:${visitorKey(request)}`, 60, 15);
          return json(await trackOrder(db, params.reference));
        }),
    },
  },
});
