import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { Button, Field, inputClass, Problem } from "@/components/orders/fields";
import { Eyebrow, SiteFooter, SiteHeader } from "@/components/site/chrome";
import { ordering, site } from "@/content/site";
import { callApi } from "@/lib/api";
import { statusText, type OrderStatus } from "@/lib/orders";

export const Route = createFileRoute("/track")({
  validateSearch: z.object({ ref: z.string().max(40).optional().catch(undefined) }),
  head: () => ({
    meta: [{ title: "Track your order | Kris Krafts" }, { name: "robots", content: "noindex" }],
  }),
  component: TrackPage,
});

type Tracked = {
  status: OrderStatus;
  placedAt: string;
  items: { name: string; quantity: number }[];
};

function TrackPage() {
  const { ref } = Route.useSearch();
  const navigate = Route.useNavigate();
  const order = useQuery({
    queryKey: ["track", ref],
    queryFn: () => callApi<Tracked>(`/orders/${encodeURIComponent(ref ?? "")}`),
    enabled: Boolean(ref),
    retry: false,
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader page="order" />
      <main className="mx-auto max-w-md px-4 py-10 md:py-16">
        <Eyebrow>{site.name}</Eyebrow>
        <h1 className="mt-3 font-display text-4xl leading-tight tracking-tight md:text-5xl">
          {ordering.trackTitle}
        </h1>
        <p className="mt-3 text-muted-foreground">{ordering.trackText}</p>
        <form
          className="mt-8 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            const value = String(new FormData(event.currentTarget).get("ref")).trim();
            if (value) void navigate({ search: { ref: value } });
          }}
        >
          <Field label="Order reference">
            <input
              key={ref}
              name="ref"
              defaultValue={ref}
              autoCapitalize="characters"
              className={`${inputClass} uppercase`}
            />
          </Field>
          <Button type="submit">Check order</Button>
        </form>
        <div className="mt-8" aria-live="polite">
          {order.isLoading && <p>Looking it up…</p>}
          <Problem error={order.error} />
          {order.data && (
            <section className="rounded-2xl border border-border bg-card p-5">
              <h2 className="font-display text-2xl capitalize">{order.data.status}</h2>
              <p className="mt-1">{statusText[order.data.status]}</p>
              <ul className="mt-4 divide-y divide-border border-t border-border">
                {order.data.items.map((item) => (
                  <li key={item.name} className="flex justify-between gap-4 py-2.5 text-sm">
                    <span>{item.name}</span>
                    <span className="tabular-nums">× {item.quantity}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
