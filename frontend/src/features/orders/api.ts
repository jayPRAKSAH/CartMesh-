import { request } from "@/lib/api";
export type OrderRequest = {
  customerId: string;
  productId: string;
  quantity: number;
};
type ResponseBody = {
  success: boolean;
  reason?: string;
  message?: string;
  availableStock?: number;
  order?: OrderRequest & { orderId: string; status: string };
  reservation?: { reservationId: string; remainingStock: number };
};
export type Attempt = OrderRequest & {
  id: string;
  time: number;
  name: string;
  code: number;
  ms: number;
  status: "Confirmed" | "Rejected" | "Unconfirmed";
  message: string;
  orderId?: string;
  reservationId?: string;
  remaining?: number;
};
export async function placeOrder(
  input: OrderRequest,
  name: string,
): Promise<Attempt> {
  const { data, ok, code, ms } = await request<ResponseBody>("orders", input);
  const confirmed = ok && data?.success && data.order?.status === "CONFIRMED";
  return {
    ...input,
    name,
    code,
    ms,
    id: crypto.randomUUID(),
    time: Date.now(),
    status: confirmed
      ? "Confirmed"
      : code >= 400 && code < 500
        ? "Rejected"
        : "Unconfirmed",
    message: confirmed
      ? "Stock reserved successfully."
      : (data?.reason ?? data?.message ?? "No confirmation received."),
    orderId: data?.order?.orderId,
    reservationId: data?.reservation?.reservationId,
    remaining: data?.reservation?.remainingStock ?? data?.availableStock,
  };
}
