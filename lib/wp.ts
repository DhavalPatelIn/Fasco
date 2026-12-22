import "server-only";

const API_URL = (process.env.WPAM_API_URL ?? "").replace(/\/+$/, "");

export const WP_ORIGIN = API_URL ? new URL(API_URL).origin : "";
export const REST_ROOT = API_URL.replace(/\/wpam\/v1$/, "");

type Options = {
  method?: "GET" | "POST";
  body?: unknown;
  /** Customer token, for customer/* routes. */
  customer?: string;
};

export type WpResult<T> = {
  ok: boolean;
  status: number;
  data: T | null;
  error: string;
  code: string;
  fields?: Record<string, string>;
  pagination?: { page: number; per_page: number; total: number; total_pages: number };
};

/**
 * Give each read its own address. Some hosts put a shared cache in front of WordPress that keeps
 * responses for days, even a refused key or another visitor's cart. This app does its own caching.
 * Uses the process timer because Next.js does not allow random values or the clock while prerendering.
 */
export function uncached(url: string) {
  return `${url}${url.includes("?") ? "&" : "?"}nocache=${process.pid}-${process.hrtime.bigint()}`;
}

/** Call a WP API Manager endpoint. Runs on the server only, so the key never reaches the browser. */
export async function wp<T>(path: string, { method = "GET", body, customer }: Options = {}): Promise<WpResult<T>> {
  if (!API_URL || !process.env.WPAM_API_KEY) {
    throw new Error("Set WPAM_API_URL and WPAM_API_KEY in .env.local (see .env.example).");
  }
  // Header values must be Latin-1: a key copied from a shortened display contains "…" and can never work.
  if (!/^[\x21-\x7e]+$/.test(process.env.WPAM_API_KEY)) {
    throw new Error(
      "WPAM_API_KEY in .env.local is not a complete key: it contains characters a key never has, such as “…”. Rotate the key in WP admin > API Manager > API Keys and copy the full value.",
    );
  }

  const headers: Record<string, string> = { "X-WPAM-Key": process.env.WPAM_API_KEY, Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (customer) headers["X-WPAM-Customer"] = customer;

  const attempts = method === "GET" ? 2 : 1;
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(method === "GET" ? uncached(`${API_URL}/${path}`) : `${API_URL}/${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        cache: "no-store",
        signal: AbortSignal.timeout(20000),
      });
      if (response.status >= 500 && attempt < attempts) continue;

      const json = await response.json().catch(() => null);
      if (response.ok && json) {
        return { ok: true, status: response.status, data: json.data, error: "", code: "", pagination: json.pagination };
      }
      return {
        ok: false,
        status: response.status,
        data: null,
        error: typeof json?.message === "string" ? json.message : "The store is not answering. Please try again.",
        code: json?.code ?? "",
        fields: json?.data?.fields,
      };
    } catch (error) {
      if (attempt >= attempts) throw error;
    }
  }
}

/** For cached reads: null when missing, throws on any other failure so a failure is never cached. */
export async function read<T>(path: string): Promise<{ data: T; pagination?: WpResult<T>["pagination"] } | null> {
  const result = await wp<T>(path);
  if (result.ok) return { data: result.data as T, pagination: result.pagination };
  if (result.status === 404) return null;
  if (result.status === 401) {
    throw new Error(`WordPress refused the API key (401) for "${path}". Check WPAM_API_KEY in .env.local.`);
  }
  throw new Error(`WordPress answered ${result.status} for "${path}": ${result.error}`);
}
