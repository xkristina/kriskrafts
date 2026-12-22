import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { json, readBody, staffApi } from "@/backend/http.server";
import { adjustStock } from "@/backend/products.server";
import { stockReasons } from "@/lib/orders";

const id = z.coerce.number().int().positive().max(2_147_483_647);
const body = z.object({
  change: z
    .number()
    .int()
    .min(-1000)
    .max(1000)
    .refine((change) => change !== 0, "Enter a number other than 0"),
  reason: z.enum(stockReasons),
});

export const Route = createFileRoute("/api/v1/admin/products_/$id/stock")({
  server: {
    handlers: {
      POST: ({ request, params }) =>
        staffApi(request, "owner", async ({ db, staff }) => {
          const { change, reason } = await readBody(request, body);
          return json(await adjustStock(db, staff, id.parse(params.id), change, reason));
        }),
    },
  },
});
