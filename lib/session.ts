import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Customer } from "./types";
import { wp, type WpResult } from "./wp";

export const CART_COOKIE = "cart_token";
export const CUSTOMER_COOKIE = "customer_token";

export const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge,
});

/** Call a signed-in customer route. Sends the visitor to the sign-in page when the session has ended. */
export async function customerApi<T>(path: string, body?: unknown): Promise<WpResult<T>> {
  const token = (await cookies()).get(CUSTOMER_COOKIE)?.value;
  if (!token) redirect("/login");
  const result = await wp<T>(`customer/${path}`, { customer: token, body, method: body === undefined ? "GET" : "POST" });
  if (result.status === 401) redirect("/login");
  return result;
}

export async function getCustomer(): Promise<Customer> {
  const result = await customerApi<Customer>("account");
  if (!result.data) throw new Error(result.error);
  return result.data;
}

/** Only paths of this site, so a crafted link cannot send a customer elsewhere after signing in. */
export function safeNext(value: unknown): string {
  return typeof value === "string" && /^\/(?![/\\])[^\\\s]*$/.test(value) ? value : "/my-account";
}
