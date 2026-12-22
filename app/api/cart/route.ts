import { ensureCart, isSameOrigin, storeApi, storeError, toCart } from "@/lib/store-api";

const ROUTES: Record<string, string> = {
  add: "cart/add-item",
  update: "cart/update-item",
  remove: "cart/remove-item",
  coupon: "cart/apply-coupon",
  uncoupon: "cart/remove-coupon",
  shipping: "cart/select-shipping-rate",
  address: "cart/update-customer",
};

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Not allowed." }, { status: 403 });

  const { action, ...body } = await request.json().catch(() => ({}));
  if (!Object.hasOwn(ROUTES, action)) return Response.json({ error: "Unknown cart action." }, { status: 400 });

  await ensureCart();
  const result = await storeApi(ROUTES[action], body);
  if (result.ok) return Response.json({ cart: await toCart(result.json) });

  // Send the real cart along, so the page can undo what it showed ahead of the answer.
  const cart = await storeApi("cart");
  return Response.json({ error: storeError(result), cart: cart.ok ? await toCart(cart.json) : null }, { status: 422 });
}
