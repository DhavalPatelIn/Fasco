import "server-only";
import { cookies } from "next/headers";
import { decode } from "./format";
import { lineImage } from "./line-image";
import { CART_COOKIE, cookieOptions, CUSTOMER_COOKIE } from "./session";
import type { Address, Cart } from "./types";
import { REST_ROOT, uncached } from "./wp";

/* eslint-disable @typescript-eslint/no-explicit-any */

export type StoreResult = { ok: boolean; status: number; json: any };

/** WooCommerce Store API call for the visitor's own cart. The cart token stays in an HTTP-only cookie. */
export async function storeApi(path: string, body?: unknown): Promise<StoreResult> {
  const jar = await cookies();
  const token = jar.get(CART_COOKIE)?.value;
  const customer = jar.get(CUSTOMER_COOKIE)?.value;

  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers["Cart-Token"] = token;
  if (customer) headers["X-WPAM-Customer"] = customer;

  const response = await fetch(body === undefined ? uncached(`${REST_ROOT}/wc/store/v1/${path}`) : `${REST_ROOT}/wc/store/v1/${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    // Creating an order also takes payment and sends email. Giving up early would hide an order that went through.
    signal: AbortSignal.timeout(path === "checkout" && body !== undefined ? 90000 : 30000),
  });
  const next = response.headers.get("Cart-Token");
  if (next && next !== token) jar.set(CART_COOKIE, next, cookieOptions(60 * 60 * 24 * 2));

  return { ok: response.ok, status: response.status, json: await response.json().catch(() => null) };
}

/** Changes need an existing cart token, so a first-time visitor gets one before adding. */
export async function ensureCart() {
  if (!(await cookies()).get(CART_COOKIE)) await storeApi("cart");
}

export async function toCart(raw: any): Promise<Cart> {
  const unit = 10 ** (raw.totals?.currency_minor_unit ?? 2);
  const amount = (value: unknown) => Number(value ?? 0) / unit;
  const address = (value: any): Address => ({ ...value });

  const lines = (raw.items ?? []).map(async (item: any) => {
    const slug = new URL(item.permalink).pathname.split("/").filter(Boolean).pop() ?? "";
    const options = (item.variation ?? []).map((option: any) => ({ label: decode(option.attribute), value: decode(option.value) }));
    return {
      key: item.key,
      id: item.id,
      name: decode(item.name),
      slug,
      image: item.images?.[0]?.src || (await lineImage(slug, options.map((option: { value: string }) => option.value))),
      quantity: item.quantity,
      max: item.quantity_limits?.maximum ?? 9999,
      price: amount(item.prices?.price),
      regular: amount(item.prices?.regular_price),
      total: amount(item.totals?.line_subtotal),
      options,
    };
  });

  return {
    currency: raw.totals?.currency_code ?? "USD",
    count: raw.items_count ?? 0,
    lines: await Promise.all(lines),
    coupons: (raw.coupons ?? []).map((coupon: any) => ({ code: coupon.code, discount: amount(coupon.totals?.total_discount) })),
    fees: (raw.fees ?? []).map((fee: any) => ({ name: decode(fee.name), total: amount(fee.totals?.total) })),
    subtotal: amount(raw.totals?.total_items),
    discount: amount(raw.totals?.total_discount),
    shipping: raw.has_calculated_shipping ? amount(raw.totals?.total_shipping) : null,
    tax: amount(raw.totals?.total_tax),
    total: amount(raw.totals?.total_price),
    needs_shipping: Boolean(raw.needs_shipping),
    rates: (raw.shipping_rates ?? []).flatMap((group: any) =>
      group.shipping_rates.map((rate: any) => ({
        package_id: group.package_id,
        rate_id: rate.rate_id,
        name: decode(rate.name),
        price: amount(rate.price),
        selected: rate.selected,
      })),
    ),
    payment_methods: raw.payment_methods ?? [],
    billing: address(raw.billing_address),
    shipping_address: address(raw.shipping_address),
    errors: (raw.errors ?? []).map((error: any) => plain(error.message)),
  };
}

const plain = (html: string) => decode(String(html ?? "").replace(/<[^>]*>/g, "")).trim();

/** A sentence the customer can act on. */
export function storeError(result: StoreResult): string {
  const details = result.json?.data?.details ?? {};
  const first = Object.values(details)[0] as { message?: string } | undefined;
  const params = Object.values(result.json?.data?.params ?? {})[0];
  return plain(first?.message || (typeof params === "string" ? params : "") || result.json?.message || "The store is not answering. Please try again.");
}

/** Reject posts sent from other sites. */
export function isSameOrigin(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  const origin = request.headers.get("origin");
  return Boolean(origin) && new URL(origin!).host === (request.headers.get("x-forwarded-host") ?? request.headers.get("host"));
}
