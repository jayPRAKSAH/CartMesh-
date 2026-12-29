// Only these explicit Next.js handlers can reach the configured upstreams.
const urls = {
  orders: process.env.ORDER_SERVICE_URL || "http://127.0.0.1:4001",
  inventory: process.env.INVENTORY_SERVICE_URL || "http://127.0.0.1:4002",
};

export async function forward(
  service: keyof typeof urls,
  path: string,
  body?: object,
) {
  const start = performance.now();
  try {
    const response = await fetch(urls[service].replace(/\/$/, "") + path, {
      method: body ? "POST" : "GET",
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(body ? 8000 : 4000),
    });
    const data = await response.json();
    return Response.json(data, {
      status: response.status,
      headers: {
        "Cache-Control": "no-store",
        "X-Service-Ms": String(Math.round(performance.now() - start)),
      },
    });
  } catch {
    return Response.json(
      {
        message:
          service === "orders"
            ? "Order service is unreachable"
            : "Inventory service is unreachable",
      },
      { status: 503 },
    );
  }
}
