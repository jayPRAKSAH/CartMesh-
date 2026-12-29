export async function request<T>(url: string, body?: object) {
  const start = performance.now();
  try {
    const response = await fetch("/api/" + url, {
      method: body ? "POST" : "GET",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(15000),
    });
    const data = (await response.json()) as T;
    return {
      data,
      ok: response.ok,
      code: response.status,
      ms: Number(
        response.headers.get("X-Service-Ms") ??
          Math.round(performance.now() - start),
      ),
    };
  } catch {
    return {
      data: null,
      ok: false,
      code: 0,
      ms: Math.round(performance.now() - start),
    };
  }
}
