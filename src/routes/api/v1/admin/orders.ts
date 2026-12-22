import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { json, readBody, staffApi } from "@/backend/http.server";
import { createOrder, listOrders, PAGE_SIZE } from "@/backend/orders.server";
import { orderInput, orderStatuses, staffOrderSources } from "@/lib/orders";

const filter = z.object({
  status: z.enum(orderStatuses).optional(),
  search: z.string().max(100).default(""),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
});

export const Route = createFileRoute("/api/v1/admin/orders")({
  server: {
    handlers: {
      GET: ({ request }) =>
        staffApi(request, "helper", async ({ db }) => {
          const query = filter.parse(Object.fromEntries(new URL(request.url).searchParams));
          return json({ ...(await listOrders(db, query)), pageSize: PAGE_SIZE });
        }),
      POST: ({ request }) =>
        staffApi(request, "helper", async ({ db, staff }) => {
          const schema = z.object({ source: z.enum(staffOrderSources), order: orderInput });
          const { source, order } = await readBody(request, schema);
          return json(await createOrder(db, order, source, staff), 201);
        }),
    },
  },
});
