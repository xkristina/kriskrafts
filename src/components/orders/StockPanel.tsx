import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Button, inputClass, Problem } from "@/components/orders/fields";
import { useStockedProducts, type StockedProduct } from "@/components/orders/products-query";
import { callApi } from "@/lib/api";

export function StockPanel() {
  const products = useStockedProducts();
  return (
    <div className="space-y-5">
      <p className="max-w-xl text-sm text-muted-foreground">
        Add what you make and take off what gets damaged. Pieces leave stock by themselves when an
        order is marked ready.
      </p>
      <Problem error={products.error} />
      {products.isPending && <p role="status">Loading stock…</p>}
      <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
        {products.data?.products.map((product) => (
          <StockRow key={product.id} product={product} />
        ))}
      </ul>
    </div>
  );
}

function StockRow({ product }: { product: StockedProduct }) {
  const client = useQueryClient();
  const [change, setChange] = useState("");
  const [reason, setReason] = useState("made");
  const save = useMutation({
    mutationFn: () =>
      callApi(`/admin/products/${product.id}/stock`, "POST", { change: Number(change), reason }),
    onSuccess: () => {
      setChange("");
      return client.invalidateQueries({ queryKey: ["studio"] });
    },
  });
  const low = product.made_to_order && product.stock <= product.low_stock_at;
  return (
    <li className="p-4">
      <form
        className="grid grid-cols-2 items-center gap-3 md:grid-cols-[minmax(0,1fr)_7rem_7rem_10rem_auto]"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate();
        }}
      >
        <p className="font-medium">
          {product.name}
          <span className="block text-sm font-normal text-muted-foreground">
            {product.category}
          </span>
        </p>
        <p className="text-right text-lg tabular-nums md:text-left">
          {product.stock}
          {low && (
            <span className="ml-2 rounded-full bg-lavender px-2 py-0.5 align-middle text-xs font-medium">
              Low
            </span>
          )}
        </p>
        <input
          type="number"
          step={1}
          required
          placeholder="+5 or -1"
          aria-label={`Change stock of ${product.name}`}
          value={change}
          onChange={(event) => setChange(event.target.value)}
          className={inputClass}
        />
        <select
          aria-label={`Reason for changing ${product.name}`}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          className={inputClass}
        >
          <option value="made">Made more</option>
          <option value="count">Count correction</option>
          <option value="damaged">Damaged</option>
        </select>
        <Button
          type="submit"
          variant="outline"
          disabled={save.isPending}
          className="col-span-2 md:col-span-1"
        >
          Save
        </Button>
      </form>
      {save.error && (
        <div className="mt-3">
          <Problem error={save.error} />
        </div>
      )}
    </li>
  );
}
