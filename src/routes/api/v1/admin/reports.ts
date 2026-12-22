import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { json, staffApi } from "@/backend/http.server";
import { salesCsv, salesReport } from "@/backend/reports.server";

const day = z.iso.date("Pick a valid date");
const query = z
  .object({ from: day, to: day, format: z.enum(["json", "csv"]).default("json") })
  .refine(({ from, to }) => from <= to, "The start date must come before the end date");

export const Route = createFileRoute("/api/v1/admin/reports")({
  server: {
    handlers: {
      GET: ({ request }) =>
        staffApi(request, "owner", async ({ db }) => {
          const { from, to, format } = query.parse(
            Object.fromEntries(new URL(request.url).searchParams),
          );
          if (format === "json") return json(await salesReport(db, from, to));
          return new Response(await salesCsv(db, from, to), {
            headers: {
              "content-type": "text/csv; charset=utf-8",
              "content-disposition": `attachment; filename="kris-krafts-sales-${from}-to-${to}.csv"`,
              "cache-control": "no-store",
            },
          });
        }),
    },
  },
});
