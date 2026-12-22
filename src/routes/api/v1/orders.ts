import { createFileRoute } from "@tanstack/react-router";

import { AppError } from "@/backend/errors.server";
import { api, json, readBody, visitorKey } from "@/backend/http.server";
import { createOrder } from "@/backend/orders.server";
import { limit } from "@/backend/rate-limit.server";
import { onlineOrders } from "@/content/site";
import { orderInput } from "@/lib/orders";

export const Route = createFileRoute("/api/v1/orders")({
  server: {
    handlers: {
      POST: ({ request }) =>
        api(request, async ({ db }) => {
          if (!onlineOrders && !import.meta.env.DEV) {
            throw new AppError(503, "orders_off", "Online orders are off. Please DM us instead.");
          }
          const input = await readBody(request, orderInput);
          await limit(db, `order:${visitorKey(request)}`, 10, 60);
          return json(await createOrder(db, input, "website"), 201);
        }),
    },
  },
});
