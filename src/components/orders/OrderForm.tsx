import { Minus, Plus } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button, Field, inputClass, Problem } from "@/components/orders/fields";
import { photoBySku } from "@/lib/catalogue";
import { formatPrice } from "@/lib/format";
import { orderInput, type OrderInput } from "@/lib/orders";

export type OrderableProduct = {
  sku: string;
  name: string;
  category: string;
  available: boolean;
  max: number;
  price?: number | undefined;
};

const contactLabels = {
  instagram: "Instagram handle",
  whatsapp: "WhatsApp number",
  email: "Email address",
} as const;

/** Picks pieces and customer details. Used by customers on /order and by staff in the studio. */
export function OrderForm({
  products,
  onSend,
  sending,
  error,
  submitLabel,
}: {
  products: OrderableProduct[];
  onSend: (order: OrderInput) => void;
  sending: boolean;
  error: unknown;
  submitLabel: string;
}) {
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [method, setMethod] = useState<keyof typeof contactLabels>("instagram");
  const [problem, setProblem] = useState<Error | null>(null);

  const categories = [...new Set(products.map((product) => product.category))];
  const pieces = Object.values(picked).reduce((sum, quantity) => sum + quantity, 0);
  const priced = products.every((product) => product.price !== undefined);
  const total = products.reduce(
    (sum, product) => sum + (product.price ?? 0) * (picked[product.sku] ?? 0),
    0,
  );
  const setQuantity = (sku: string, quantity: number) =>
    setPicked((current) => ({ ...current, [sku]: quantity }));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = orderInput.safeParse({
      customerName: form.get("customerName"),
      contactMethod: method,
      contact: form.get("contact"),
      fulfilment: form.get("fulfilment"),
      note: form.get("note"),
      items: Object.entries(picked)
        .filter(([, quantity]) => quantity > 0)
        .map(([sku, quantity]) => ({ sku, quantity })),
    });
    if (!result.success) {
      setProblem(new Error(result.error.issues[0]?.message ?? "Check the form and try again."));
      return;
    }
    setProblem(null);
    onSend(result.data);
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-10">
      {categories.map((category) => (
        <fieldset key={category}>
          <legend className="font-display text-2xl">{category}</legend>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {products
              .filter((product) => product.category === category)
              .map((product) => {
                const quantity = picked[product.sku] ?? 0;
                const photo = photoBySku.get(product.sku);
                return (
                  <li
                    key={product.sku}
                    className={`flex flex-col overflow-hidden rounded-2xl border bg-card ${quantity > 0 ? "border-primary ring-1 ring-primary" : "border-border"}`}
                  >
                    {photo ? (
                      <img
                        src={photo}
                        alt=""
                        loading="lazy"
                        className={`aspect-square w-full object-cover ${product.available ? "" : "opacity-50"}`}
                      />
                    ) : (
                      <span className="grid aspect-square place-items-center bg-secondary px-3 text-center text-sm text-muted-foreground">
                        Photo coming soon
                      </span>
                    )}
                    <div className="flex flex-1 flex-col justify-between gap-3 p-3">
                      <p className="text-sm font-medium">
                        {product.name}
                        {product.price !== undefined && (
                          <span className="block font-normal text-muted-foreground">
                            {formatPrice(product.price)}
                          </span>
                        )}
                      </p>
                      {product.available ? (
                        <div className="flex items-center justify-between">
                          <button
                            type="button"
                            aria-label={`Remove one ${product.name}`}
                            disabled={quantity === 0}
                            onClick={() => setQuantity(product.sku, quantity - 1)}
                            className="grid size-11 place-items-center rounded-full border border-foreground/40 disabled:opacity-40"
                          >
                            <Minus className="size-4" aria-hidden="true" />
                          </button>
                          <span
                            aria-live="polite"
                            aria-label={`${quantity} ${product.name}`}
                            className="tabular-nums"
                          >
                            {quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Add one ${product.name}`}
                            disabled={quantity >= product.max}
                            onClick={() => setQuantity(product.sku, quantity + 1)}
                            className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground disabled:opacity-40"
                          >
                            <Plus className="size-4" aria-hidden="true" />
                          </button>
                        </div>
                      ) : (
                        <p className="py-2.5 text-sm text-muted-foreground">Sold out</p>
                      )}
                    </div>
                  </li>
                );
              })}
          </ul>
        </fieldset>
      ))}

      <div className="grid max-w-2xl gap-5 sm:grid-cols-2">
        <Field label="Name">
          <input name="customerName" autoComplete="name" className={inputClass} />
        </Field>
        <Field label="Get it by">
          <select name="fulfilment" className={inputClass}>
            <option value="pickup">Pick up in Kingston</option>
            <option value="delivery">Delivery</option>
          </select>
        </Field>
        <Field label="Best way to reach you">
          <select
            value={method}
            onChange={(event) => setMethod(event.target.value as keyof typeof contactLabels)}
            className={inputClass}
          >
            <option value="instagram">Instagram</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="email">Email</option>
          </select>
        </Field>
        <Field label={contactLabels[method]}>
          <input
            name="contact"
            type={method === "email" ? "email" : method === "whatsapp" ? "tel" : "text"}
            className={inputClass}
          />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Anything we should know? (optional)">
            <textarea name="note" rows={3} maxLength={500} className={inputClass} />
          </Field>
        </div>
      </div>

      <div className="space-y-4">
        <Problem error={problem ?? error} />
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" disabled={sending}>
            {sending ? "Sending…" : submitLabel}
          </Button>
          <p className="text-sm text-muted-foreground">
            {pieces === 1 ? "1 piece" : `${pieces} pieces`}
            {priced && pieces > 0 && ` · ${formatPrice(total)}`}
          </p>
        </div>
      </div>
    </form>
  );
}
