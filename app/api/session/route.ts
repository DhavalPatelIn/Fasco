import { cookies } from "next/headers";
import { CART_COOKIE, CUSTOMER_COOKIE } from "@/lib/session";
import { storeApi, toCart } from "@/lib/store-api";
import type { Customer } from "@/lib/types";
import { wp } from "@/lib/wp";

/** The visitor's cart and account. Pages stay static, the browser asks for this once. */
export async function GET() {
  const jar = await cookies();
  const token = jar.get(CUSTOMER_COOKIE)?.value;

  const [cart, account] = await Promise.all([
    jar.has(CART_COOKIE) || token ? storeApi("cart") : null,
    token ? wp<Customer>("customer/account", { customer: token }) : null,
  ]);
  if (account?.status === 401) jar.delete(CUSTOMER_COOKIE);
  if (cart && !cart.ok && cart.status < 500) jar.delete(CART_COOKIE);

  return Response.json(
    { cart: cart?.ok ? await toCart(cart.json) : null, customer: account?.data ?? null },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
