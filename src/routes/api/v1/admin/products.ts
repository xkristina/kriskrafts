import { createFileRoute } from "@tanstack/react-router";

import { json, staffApi } from "@/backend/http.server";
import { listProducts } from "@/backend/products.server";

export const Route = createFileRoute("/api/v1/admin/products")({
  server: {
    handlers: {
      GET: ({ request }) =>
        staffApi(request, "helper", async ({ db }) => json({ products: await listProducts(db) })),
    },
  },
});
