import { request } from "@/lib/api";
export type Product = {
  productId: string;
  name: string;
  availableStock: number;
};
export const getInventory = () => request<{ products: Product[] }>("inventory");
