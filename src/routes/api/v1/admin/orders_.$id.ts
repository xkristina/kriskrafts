import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { json, readBody, staffApi } from "@/backend/http.server";
import { changeStatus } from "@/backend/orders.server";
import { orderStatuses } from "@/lib/orders";

const id = z.coerce.number().int().positive().max(2_147_483_647);

export const Route = createFileRoute("/api/v1/admin/orders_/$id")({
  server: {
    handlers: {
      PATCH: ({ request, params }) =>
        staffApi(request, "helper", async ({ db, staff }) => {
          const { status } = await readBody(request, z.object({ status: z.enum(orderStatuses) }));
          return json(await changeStatus(db, staff, id.parse(params.id), status));
        }),
    },
  },
});
