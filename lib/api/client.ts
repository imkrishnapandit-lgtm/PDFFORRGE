// Central place that decides whether API calls hit the mock adapter or a
// real backend. Mock adapters are opt-in for local UI prototyping; live
// routes are the safe default so authentication and processing never look
// successful when nothing was actually saved or run.

export const USE_MOCK = process.env.NEXT_PUBLIC_API_MODE === "mock";

export function mockDelay(ms = 600): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function mockId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export class ApiError extends Error {
  constructor(public code: string, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Wraps fetch to a real backend. Never put secrets here — only relative
 * paths that hit our own /api routes or an authenticated origin, and let
 * the server-side route handlers hold any provider credentials.
 */
export async function apiFetch<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const isFormData = init?.body instanceof FormData;
  const res = await fetch(path, {
    ...init,
    credentials: "same-origin",
    headers: isFormData ? init?.headers : { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(body.code ?? "unknown_error", body.message ?? res.statusText);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}
