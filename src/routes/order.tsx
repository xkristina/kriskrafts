import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { OrderForm, type OrderableProduct } from "@/components/orders/OrderForm";
import { Problem } from "@/components/orders/fields";
import { Eyebrow, PillLink, SiteFooter, SiteHeader } from "@/components/site/chrome";
import { onlineOrders, ordering, site } from "@/content/site";
import { callApi } from "@/lib/api";
import type { OrderInput } from "@/lib/orders";

export const Route = createFileRoute("/order")({
  head: () => ({
    meta: [
      { title: "Order | Kris Krafts" },
      { name: "description", content: "Send Kris Krafts an order request." },
      ...(onlineOrders ? [] : [{ name: "robots", content: "noindex" }]),
    ],
  }),
  component: OrderPage,
});

// While online orders are off, the page still works in local development.
const open = onlineOrders || import.meta.env.DEV;

function OrderPage() {
  const products = useQuery({
    queryKey: ["products"],
    queryFn: () => callApi<{ products: OrderableProduct[] }>("/products"),
    enabled: open,
  });
  const send = useMutation({
    mutationFn: (order: OrderInput) => callApi<{ reference: string }>("/orders", "POST", order),
    onSuccess: () => window.scrollTo(0, 0),
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader page="order" />
      <main className="mx-auto max-w-6xl px-4 py-10 md:px-8 md:py-16">
        <Eyebrow>{site.name}</Eyebrow>
        {!open ? (
          <>
            <Heading title={ordering.offTitle} text={ordering.offText} />
            <PillLink href={site.krafts.dm} className="mt-6">
              Message {site.krafts.handle}
            </PillLink>
          </>
        ) : send.data ? (
          <div role="status">
            <Heading title={ordering.sentTitle} text={ordering.sentText} />
            <p className="mt-6 inline-block rounded-2xl bg-lavender-soft px-6 py-4 font-display text-3xl tracking-wide select-all">
              {send.data.reference}
            </p>
            <p className="mt-6">
              <Link
                to="/track"
                search={{ ref: send.data.reference }}
                className="inline-block py-2 underline underline-offset-4"
              >
                Check on this order
              </Link>
            </p>
          </div>
        ) : (
          <>
            <Heading title={ordering.title} text={ordering.text} />
            <div className="mt-10">
              {products.isPending && <p role="status">Loading the shop…</p>}
              <Problem error={products.error} />
              {products.data && (
                <OrderForm
                  products={products.data.products}
                  onSend={send.mutate}
                  sending={send.isPending}
                  error={send.error}
                  submitLabel="Send order request"
                />
              )}
            </div>
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

function Heading({ title, text }: { title: string; text: string }) {
  return (
    <>
      <h1 className="mt-3 font-display text-4xl leading-tight tracking-tight md:text-5xl">
        {title}
      </h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{text}</p>
    </>
  );
}
