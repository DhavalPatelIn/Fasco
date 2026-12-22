"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { money } from "@/lib/format";
import { FreeShipping, MiniCartItem, type ShippingGoal } from "./cart-parts";
import { Icon } from "./icons";
import { useStore } from "./store-provider";

export function CartDrawer({ goal }: { goal: ShippingGoal }) {
  const { cart, ready, busy, error, drawerOpen, setDrawerOpen } = useStore();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (drawerOpen && !element?.open) element?.showModal();
    if (!drawerOpen && element?.open) element.close();
  }, [drawerOpen]);

  const close = () => setDrawerOpen(false);
  const filled = cart && cart.lines.length > 0;

  return (
    <dialog ref={dialog} onClose={close} aria-label="Shopping cart" className="mini-cart">
      <div className="mini-cart__overlay" onClick={close} />
      <div className="mini-cart__panel">
        <button type="button" className="mini-cart__close" onClick={close} aria-label="Close cart">
          <Icon name="close" size={24} />
        </button>
        <h2 className="mini-cart__title">Shopping Cart</h2>
        <div className="mini-cart__body">
          {error && (
            <p role="alert" className="notice is-error">
              {error}
            </p>
          )}
          {filled ? (
            <>
              <FreeShipping cart={cart} goal={goal} />
              <ul className="mini-cart__items">
                {cart.lines.map((line) => (
                  <MiniCartItem key={line.key} line={line} currency={cart.currency} />
                ))}
              </ul>
              <div className="mini-cart__foot">
                <p className="cart-subtotal">
                  <span>Subtotal</span>
                  <span>{money(cart.subtotal, cart.currency)}</span>
                </p>
                <Link href="/checkout" className="btn btn--block" onClick={close} aria-busy={busy}>
                  Checkout
                </Link>
                <Link href="/cart" className="cart-link" onClick={close}>
                  View Cart
                </Link>
              </div>
            </>
          ) : ready ? (
            <>
              <p className="mini-cart__empty">Your cart is empty.</p>
              <Link href="/shop" className="btn self-start" onClick={close}>
                Go to shop
              </Link>
            </>
          ) : (
            <p className="mini-cart__empty">Loading your cart…</p>
          )}
        </div>
      </div>
    </dialog>
  );
}
