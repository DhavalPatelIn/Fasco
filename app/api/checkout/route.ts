import { revalidateTag } from "next/cache";
import { cookies } from "next/headers";
import { CART_COOKIE } from "@/lib/session";
import { isSameOrigin, storeApi, storeError } from "@/lib/store-api";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Not allowed." }, { status: 403 });

  const { billing_address, shipping_address, payment_method, customer_note } = await request.json().catch(() => ({}));
  const result = await storeApi("checkout", { billing_address, shipping_address, payment_method, customer_note });
  const order = result.json;
  const payment = order?.payment_result;

  if (!result.ok || payment?.payment_status === "failure" || payment?.payment_status === "error") {
    const detail = payment?.payment_details?.find((item: { key: string }) => item.key === "errorMessage")?.value;
    return Response.json({ error: detail || storeError(result) }, { status: 422 });
  }

  // Stock has changed. The order owns the items now, so the visitor starts with a new cart.
  revalidateTag("products", { expire: 0 });
  (await cookies()).delete(CART_COOKIE);

  // A gateway with its own payment page answers with that page. Offline methods answer with WooCommerce's thank-you page.
  const next = payment?.redirect_url ? new URL(payment.redirect_url) : null;
  const external = next && next.protocol === "https:" && !next.pathname.includes("/order-received/") ? next.href : null;

  return Response.json({
    redirect: external ?? `/checkout/order-received/${order.order_id}?key=${encodeURIComponent(order.order_key)}`,
    external: Boolean(external),
  });
}
