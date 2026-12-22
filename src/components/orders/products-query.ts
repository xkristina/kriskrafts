import { useQuery } from "@tanstack/react-query";

import { callApi } from "@/lib/api";

export type StockedProduct = {
  id: number;
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  low_stock_at: number;
  made_to_order: boolean;
  active: boolean;
};

export const useStockedProducts = () =>
  useQuery({
    queryKey: ["studio", "products"],
    queryFn: () => callApi<{ products: StockedProduct[] }>("/admin/products"),
  });
