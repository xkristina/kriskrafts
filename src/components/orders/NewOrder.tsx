import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Button, Field, inputClass, Problem } from "@/components/orders/fields";
import { OrderForm } from "@/components/orders/OrderForm";
import { useStockedProducts } from "@/components/orders/products-query";
import { callApi } from "@/lib/api";
import type { OrderInput } from "@/lib/orders";

/** Adds an order that came in by DM or at a market, so every sale is in one place. */
export function NewOrder() {
  const client = useQueryClient();
  const [source, setSource] = useState("instagram");
  const products = useStockedProducts();
  const save = useMutation({
    mutationFn: (order: OrderInput) =>
      callApi<{ reference: string }>("/admin/orders", "POST", { source, order }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["studio"] }),
  });

  if (save.data) {
    return (
      <div role="status" className="space-y-4">
        <p>
          Saved as <strong className="select-all">{save.data.reference}</strong>.
        </p>
        <Button onClick={() => save.reset()}>Add another</Button>
      </div>
    );
  }
  return (
    <div className="space-y-8">
      <div className="max-w-xs">
        <Field label="Where did it come from?">
          <select
            value={source}
            onChange={(event) => setSource(event.target.value)}
            className={inputClass}
          >
            <option value="instagram">Instagram DM</option>
            <option value="market">Market booth</option>
          </select>
        </Field>
      </div>
      <Problem error={products.error} />
      {products.data && (
        <OrderForm
          products={products.data.products
            .filter((product) => product.active)
            .map((product) => ({
              ...product,
              available: product.made_to_order || product.stock > 0,
              max: product.made_to_order ? 50 : product.stock,
            }))}
          onSend={save.mutate}
          sending={save.isPending}
          error={save.error}
          submitLabel="Save order"
        />
      )}
    </div>
  );
}
