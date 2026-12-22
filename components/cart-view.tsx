"use client";

import Link from "next/link";
import { money } from "@/lib/format";
import { CartTableRow, EmptyCart } from "./cart-parts";
import { useStore } from "./store-provider";

export function CartView() {
  const { cart, ready, error } = useStore();
  if (!cart?.lines.length) return <div className="wrap cart-page">{ready ? <EmptyCart /> : <div className="skeleton h-80" aria-label="Loading your cart" />}</div>;

  return (
    <div className="wrap cart-page">
      {(error || cart.errors.length > 0) && (
        <div role="alert" className="notice is-error">
          {[error, ...cart.errors].filter(Boolean).map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      )}
      <table className="cart-table">
        <thead>
          <tr>
            <th className="cart-table__product">Product</th>
            <th className="cart-table__price">Price</th>
            <th className="cart-table__qty">Quantity</th>
            <th className="cart-table__total">Total</th>
          </tr>
        </thead>
        <tbody>
          {cart.lines.map((line) => (
            <CartTableRow key={line.key} line={line} currency={cart.currency} />
          ))}
        </tbody>
      </table>
      <div className="cart-collaterals">
        <section className="cart-summary" aria-label="Order summary">
          {cart.discount > 0 && (
            <p className="cart-summary__row">
              <span>Discount</span>
              <span>−{money(cart.discount, cart.currency)}</span>
            </p>
          )}
          <p className="cart-subtotal">
            <span>Subtotal</span>
            <span>{money(cart.subtotal, cart.currency)}</span>
          </p>
          <Link href="/checkout" className="btn btn--block">
            Checkout
          </Link>
          <Link href="/shop" className="cart-link">
            Continue Shopping
          </Link>
        </section>
      </div>
    </div>
  );
}
