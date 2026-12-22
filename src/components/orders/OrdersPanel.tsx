import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Button, Field, inputClass, Problem } from "@/components/orders/fields";
import { callApi } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { nextStatuses, orderStatuses, type OrderStatus } from "@/lib/orders";

type Order = {
  id: number;
  reference: string;
  customer_name: string;
  contact_method: string;
  contact: string;
  fulfilment: string;
  note: string;
  source: string;
  status: OrderStatus;
  created_at: string;
  total: number;
  items: { name: string; quantity: number }[];
};

const moveLabels: Record<OrderStatus, string> = {
  new: "Reopen",
  confirmed: "Confirm",
  ready: "Mark ready",
  completed: "Complete",
  cancelled: "Cancel",
};

const badge: Record<OrderStatus, string> = {
  new: "bg-lavender",
  confirmed: "bg-lavender-soft",
  ready: "bg-sage-soft",
  completed: "bg-secondary",
  cancelled: "border border-border",
};

const dateText = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "America/Jamaica",
  });

export function OrdersPanel() {
  const client = useQueryClient();
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const query = new URLSearchParams({ page: String(page), search, ...(status ? { status } : {}) });
  const orders = useQuery({
    queryKey: ["studio", "orders", query.toString()],
    queryFn: () =>
      callApi<{ orders: Order[]; total: number; pageSize: number }>(`/admin/orders?${query}`),
    placeholderData: keepPreviousData,
  });
  const move = useMutation({
    mutationFn: ({ id, to }: { id: number; to: OrderStatus }) =>
      callApi(`/admin/orders/${id}`, "PATCH", { status: to }),
    onSettled: () => client.invalidateQueries({ queryKey: ["studio"] }),
  });
  const pages = Math.max(1, Math.ceil((orders.data?.total ?? 0) / (orders.data?.pageSize ?? 1)));

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:max-w-xl sm:grid-cols-2">
        <Field label="Search">
          <input
            type="search"
            placeholder="Name, contact or reference"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            className={inputClass}
          />
        </Field>
        <Field label="Status">
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as OrderStatus | "");
              setPage(1);
            }}
            className={`${inputClass} capitalize`}
          >
            <option value="">All orders</option>
            {orderStatuses.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Problem error={orders.error} />
      {orders.isPending && <p role="status">Loading orders…</p>}
      {orders.data?.orders.length === 0 && <p>No orders match.</p>}
      <ul className="space-y-3">
        {orders.data?.orders.map((order) => (
          <li
            key={order.id}
            aria-label={`Order ${order.reference}`}
            className="rounded-2xl border border-border bg-card p-4 md:p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
              <div>
                <h2 className="text-lg font-medium">
                  {order.customer_name}{" "}
                  <span
                    className={`ml-1 rounded-full px-2.5 py-0.5 align-middle text-xs font-medium capitalize ${badge[order.status]}`}
                  >
                    {order.status}
                  </span>
                </h2>
                <p className="text-sm break-all text-muted-foreground">
                  {order.contact} · {order.fulfilment === "pickup" ? "Pick up" : "Delivery"} · via{" "}
                  {order.source}
                </p>
              </div>
              <p className="text-sm sm:text-right">
                <span className="block text-lg font-medium tabular-nums">
                  {formatPrice(order.total)}
                </span>
                <span className="text-muted-foreground">
                  {order.reference} · {dateText(order.created_at)}
                </span>
              </p>
            </div>
            <p className="mt-3 text-sm">
              {order.items.map((item) => `${item.quantity} × ${item.name}`).join(", ")}
            </p>
            {order.note && (
              <p className="mt-2 text-sm break-words text-muted-foreground">Note: {order.note}</p>
            )}
            {move.error && move.variables?.id === order.id && (
              <div className="mt-3">
                <Problem error={move.error} />
              </div>
            )}
            {nextStatuses[order.status].length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {nextStatuses[order.status].map((to) => (
                  <Button
                    key={to}
                    variant={to === "cancelled" ? "outline" : "solid"}
                    disabled={move.isPending}
                    onClick={() => {
                      if (
                        to === "cancelled" &&
                        !window.confirm(`Cancel order ${order.reference}? This can't be undone.`)
                      )
                        return;
                      move.mutate({ id: order.id, to });
                    }}
                  >
                    {moveLabels[to]}
                  </Button>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <div className="flex items-center gap-4">
          <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Newer
          </Button>
          <span className="text-sm">
            Page {page} of {pages}
          </span>
          <Button variant="outline" disabled={page >= pages} onClick={() => setPage(page + 1)}>
            Older
          </Button>
        </div>
      )}
    </div>
  );
}
