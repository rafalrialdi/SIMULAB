const BASE_URL = "/api";

export class ApiError extends Error {
  constructor(message, { status = 0, retryAfter = null, isRateLimit = false } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.retryAfter = retryAfter;
    this.isRateLimit = isRateLimit;
  }
}

export async function api(path, { method = "GET", body, signal } = {}) {
  const isGet = method === "GET";
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const headers = !isFormData && body ? { "Content-Type": "application/json" } : undefined;
  const serializedBody = isFormData ? body : body ? JSON.stringify(body) : undefined;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: serializedBody,
    signal,
    ...(isGet ? { cache: "no-cache" } : {}),
  });

  if (res.status === 429) {
    const text = (await res.text()).trim();
    const retryAfter = Number(res.headers.get("Retry-After")) || null;
    throw new ApiError(
      text || "Terlalu banyak permintaan dari IP Anda. Silakan coba beberapa menit lagi.",
      { status: 429, retryAfter, isRateLimit: true }
    );
  }

  if (!res.ok) {
    const text = await res.text();
    let msg = `Permintaan gagal (${res.status})`;
    try {
      const parsed = JSON.parse(text);
      if (parsed?.error) msg = parsed.error;
    } catch {
      if (text.trim()) msg = text.trim();
    }
    throw new ApiError(msg, { status: res.status });
  }

  if (res.status === 204) return null;
  const data = await res.json();
  if (data?.error) {
    throw new ApiError(data.error, { status: res.status });
  }
  return data;
}
