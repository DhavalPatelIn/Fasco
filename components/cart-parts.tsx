"use client";

import Image from "next/image";
import Link from "next/link";
import { money } from "@/lib/format";
import type { Cart, CartLine } from "@/lib/types";
import { useStore } from "./store-provider";

export function Quantity({ value, max, onChange, label, disabled }: { value: number; max: number; onChange: (value: number) => void; label: string; disabled?: boolean }) {
  return (
    <div className="qty-stepper" role="group" aria-label={label}>
      <button type="button" className="qty-stepper__btn" disabled={disabled || value <= 1} onClick={() => onChange(value - 1)} aria-label="Decrease quantity">
        −
      </button>
      <span className="qty-stepper__input" aria-live="polite">
        {value}
      </span>
      <button type="button" className="qty-stepper__btn" disabled={disabled || value >= max} onClick={() => onChange(value + 1)} aria-label="Increase quantity">
        +
      </button>
    </div>
  );
}

/** A line just added has no key from the store yet, so it cannot change. */
const isSaving = (line: CartLine) => line.key.startsWith("new-");

const optionText = (line: CartLine) => line.options.map((option) => `${option.label}: ${option.value}`).join(", ");

/** The parts both cart layouts share. */
function useLineParts(line: CartLine, block: "cart-item" | "mini-cart") {
  const { setQuantity, remove, setDrawerOpen } = useStore();
  const href = `/product/${line.slug}`;
  const close = () => setDrawerOpen(false);
  return {
    thumb: (
      <Link href={href} onClick={close} className={`${block}__thumb`} tabIndex={-1} aria-label={line.name}>
        {line.image && <Image src={line.image} alt="" width={168} height={225} sizes="168px" />}
      </Link>
    ),
    name: (
      <Link href={href} onClick={close} className="hover:underline">
        {line.name}
      </Link>
    ),
    quantity: <Quantity value={line.quantity} max={line.max} disabled={isSaving(line)} onChange={(value) => setQuantity(line.key, value)} label={`Quantity of ${line.name}`} />,
    remove: (
      <button type="button" className={`${block}__remove disabled:opacity-40`} disabled={isSaving(line)} onClick={() => remove(line.key)} aria-label={`Remove ${line.name}`}>
        Remove
      </button>
    ),
  };
}

export function CartTableRow({ line, currency }: { line: CartLine; currency: string }) {
  const parts = useLineParts(line, "cart-item");
  return (
    <tr>
      <td className="cart-table__product">
        <div className="cart-item">
          {parts.thumb}
          <div className="cart-item__info">
            <p className="cart-item__name">{parts.name}</p>
            {line.options.length > 0 && <p className="cart-item__meta">{optionText(line)}</p>}
            {parts.remove}
          </div>
        </div>
      </td>
      <td className="cart-table__price" data-title="Price">
        {money(line.price, currency)}
      </td>
      <td className="cart-table__qty">{parts.quantity}</td>
      <td className="cart-table__total" data-title="Total">
        {money(line.total, currency)}
      </td>
    </tr>
  );
}

export function MiniCartItem({ line, currency }: { line: CartLine; currency: string }) {
  const parts = useLineParts(line, "mini-cart");
  return (
    <li className="mini-cart__item">
      {parts.thumb}
      <div className="mini-cart__info">
        <p className="mini-cart__name">{parts.name}</p>
        {line.options.length > 0 && <p className="mini-cart__meta">{optionText(line)}</p>}
        <p className="mini-cart__price">{money(line.total, currency)}</p>
        {parts.quantity}
        {parts.remove}
      </div>
    </li>
  );
}

export type ShippingGoal = { threshold: number; message: string; reached: string };

export function FreeShipping({ cart, goal }: { cart: Cart; goal: ShippingGoal }) {
  if (!goal.threshold || !cart.needs_shipping) return null;
  const left = goal.threshold - (cart.subtotal - cart.discount);
  const [before, after] = goal.message.split("{amount}");
  return (
    <p className="free-ship">
      {left <= 0 ? (
        goal.reached
      ) : (
        <>
          {before}
          <strong>{money(left, cart.currency)}</strong>
          {after}
        </>
      )}
    </p>
  );
}

export function EmptyCart() {
  return (
    <div className="saved-list__empty">
      <p>Your cart is empty.</p>
      <Link href="/shop" className="btn">
        Go to shop
      </Link>
    </div>
  );
}
