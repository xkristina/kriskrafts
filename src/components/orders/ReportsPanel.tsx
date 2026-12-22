import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

import { Field, inputClass, Problem } from "@/components/orders/fields";
import { callApi } from "@/lib/api";
import { formatPrice } from "@/lib/format";

type Report = {
  summary: { orders: number; revenue: number; pieces: number; average: number };
  byMonth: { month: string; orders: number; revenue: number }[];
  topProducts: { name: string; category: string; pieces: number; revenue: number }[];
  bySource: { source: string; orders: number; revenue: number }[];
  lowStock: { name: string; stock: number; needed: number }[];
};

/** Today's date in Jamaica as YYYY-MM-DD, moved back by a number of days. */
const jamaicaDay = (daysAgo = 0) =>
  new Date(Date.now() - daysAgo * 86_400_000).toLocaleDateString("en-CA", {
    timeZone: "America/Jamaica",
  });

const monthText = (month: string) =>
  new Date(`${month}-15T12:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

export function ReportsPanel() {
  const [from, setFrom] = useState(() => jamaicaDay(90));
  const [to, setTo] = useState(() => jamaicaDay());
  const range = new URLSearchParams({ from, to });
  const report = useQuery({
    queryKey: ["studio", "reports", from, to],
    queryFn: () => callApi<Report>(`/admin/reports?${range}`),
    placeholderData: keepPreviousData,
    enabled: Boolean(from && to),
    retry: false,
  });
  const data = report.data;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end gap-4">
        <Field label="From">
          <input
            type="date"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="To">
          <input
            type="date"
            value={to}
            onChange={(event) => setTo(event.target.value)}
            className={inputClass}
          />
        </Field>
        <a
          href={`/api/v1/admin/reports?${range}&format=csv`}
          download
          className="inline-flex min-h-11 items-center rounded-full border border-foreground/40 px-5 text-sm font-medium hover:bg-foreground/5"
        >
          Download CSV
        </a>
      </div>
      <Problem error={report.error} />
      {data && !report.error && (
        <>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-4">
            {[
              ["Sales", formatPrice(data.summary.revenue)],
              ["Completed orders", data.summary.orders],
              ["Pieces sold", data.summary.pieces],
              ["Average order", formatPrice(data.summary.average)],
            ].map(([label, value]) => (
              <div key={label} className="bg-card p-4">
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="mt-1 font-display text-3xl">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="grid gap-8 lg:grid-cols-2">
            <Table
              title="Best sellers"
              head={["Piece", "Sold", "Sales"]}
              rows={data.topProducts.map((row) => [row.name, row.pieces, formatPrice(row.revenue)])}
            />
            <Table
              title="Make next"
              head={["Piece", "In stock", "Needed for open orders"]}
              rows={data.lowStock.map((row) => [row.name, row.stock, row.needed])}
            />
            <Table
              title="By month"
              head={["Month", "Orders", "Sales"]}
              rows={data.byMonth.map((row) => [
                monthText(row.month),
                row.orders,
                formatPrice(row.revenue),
              ])}
            />
            <Table
              title="Where orders come from"
              head={["Source", "Orders", "Sales"]}
              rows={data.bySource.map((row) => [
                <span className="capitalize">{row.source}</span>,
                row.orders,
                formatPrice(row.revenue),
              ])}
            />
          </div>
        </>
      )}
    </div>
  );
}

function Table({ title, head, rows }: { title: string; head: string[]; rows: ReactNode[][] }) {
  return (
    <section>
      <h2 className="font-display text-2xl">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">Nothing to show for now.</p>
      ) : (
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="border-b border-foreground/30">
              {head.map((cell, index) => (
                <th
                  key={cell}
                  scope="col"
                  className={`py-2 font-medium ${index === 0 ? "text-left" : "pl-3 text-right"}`}
                >
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="border-b border-border">
                {row.map((cell, index) => (
                  <td
                    key={index}
                    className={`py-2.5 ${index === 0 ? "" : "pl-3 text-right tabular-nums"}`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
