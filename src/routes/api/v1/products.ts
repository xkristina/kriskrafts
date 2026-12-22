import { createFileRoute } from "@tanstack/react-router";

import { api, json } from "@/backend/http.server";
import { listProducts } from "@/backend/products.server";
import { showPrices } from "@/content/site";

export const Route = createFileRoute("/api/v1/products")({
  server: {
    handlers: {
      GET: ({ request }) =>
        api(request, async ({ db }) => {
          const products = (await listProducts(db)).filter((product) => product.active);
          return json({
            products: products.map((product) => ({
              sku: product.sku,
              name: product.name,
              category: product.category,
              available: product.made_to_order || product.stock > 0,
              // Hand-painted pieces can't be made again, so orders stop at what's left.
              max: product.made_to_order ? 50 : Math.min(product.stock, 50),
              ...(showPrices ? { price: product.price } : {}),
            })),
          });
        }),
    },
  },
});
