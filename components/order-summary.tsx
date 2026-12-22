"use client";

import { useState } from "react";
import { money } from "@/lib/format";
import type { Cart } from "@/lib/types";
import { useStore } from "./store-provider";

export function Totals({ cart }: { cart: Cart }) {
  const { send, busy } = useStore();
  return (
    <table className={`order-summary__totals transition-opacity ${busy ? "opacity-60" : ""}`} aria-busy={busy}>
      <tbody>
        <tr>
          <th scope="row">Subtotal</th>
          <td>{money(cart.subtotal, cart.currency)}</td>
        </tr>
        {cart.coupons.map((coupon) => (
          <tr key={coupon.code}>
            <th scope="row">
              Coupon {coupon.code}{" "}
              <button type="button" className="link text-sm text-muted" onClick={() => send({ action: "uncoupon", code: coupon.code })}>
                Remove
              </button>
            </th>
            <td>−{money(coupon.discount, cart.currency)}</td>
          </tr>
        ))}
        {cart.fees.map((fee) => (
          <tr key={fee.name}>
            <th scope="row">{fee.name}</th>
            <td>{money(fee.total, cart.currency)}</td>
          </tr>
        ))}
        {cart.needs_shipping && (
          <tr>
            <th scope="row">Shipping</th>
            <td>{cart.shipping === null ? "Enter your address" : cart.shipping ? money(cart.shipping, cart.currency) : "Free"}</td>
          </tr>
        )}
        {cart.tax > 0 && (
          <tr>
            <th scope="row">Tax</th>
            <td>{money(cart.tax, cart.currency)}</td>
          </tr>
        )}
        <tr className="total">
          <th scope="row">Total</th>
          <td>{money(cart.total, cart.currency)}</td>
        </tr>
      </tbody>
    </table>
  );
}

/** Not a <form>, because at checkout it sits inside one. */
export function CouponForm() {
  const { send } = useStore();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const apply = async () => {
    if (!code.trim()) return;
    const message = await send({ action: "coupon", code: code.trim() });
    setError(message);
    if (!message) setCode("");
  };
  return (
    <>
      <div className="order-summary__coupon">
        <input aria-label="Discount code" placeholder="Discount code" value={code} onChange={(event) => setCode(event.target.value)} onKeyDown={(event) => event.key === "Enter" && (event.preventDefault(), apply())} aria-invalid={Boolean(error)} />
        <button type="button" className="btn" onClick={apply}>
          Apply
        </button>
      </div>
      <p role="alert" className="form-error empty:hidden">
        {error}
      </p>
    </>
  );
}
