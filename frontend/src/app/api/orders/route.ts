import { forward } from "@/lib/services";
export async function POST(request: Request) {
  if (
    request.headers.get("content-type")?.split(";")[0].trim() !==
    "application/json"
  ) {
    return Response.json({ message: "Use JSON for orders." }, { status: 415 });
  }
  const input = await request.json().catch(() => null);
  if (
    typeof input?.customerId !== "string" ||
    !input.customerId.trim() ||
    typeof input?.productId !== "string" ||
    !input.productId.trim() ||
    !Number.isSafeInteger(input.quantity) ||
    input.quantity < 1
  ) {
    return Response.json(
      { message: "Invalid order details." },
      { status: 400 },
    );
  }
  // Stock validation and reservation belong to the backend.
  return forward("orders", "/orders", {
    customerId: input.customerId.trim(),
    productId: input.productId,
    quantity: input.quantity,
  });
}
