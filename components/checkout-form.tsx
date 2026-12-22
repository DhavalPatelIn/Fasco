"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent, type SubmitEvent } from "react";
import { readAddress } from "@/lib/address";
import { money } from "@/lib/format";
import type { Address, CountryOption, PaymentMethod } from "@/lib/types";
import { AddressFields, Field } from "./address-fields";
import { EmptyCart } from "./cart-parts";
import { CouponForm, Totals } from "./order-summary";
import { useStore } from "./store-provider";

type Props = { countries: CountryOption[]; defaultCountry: string; defaultStates: CountryOption[]; methods: PaymentMethod[]; buttonText: string; copyright?: string };

/** Fields that change shipping prices and tax. */
const RATE_FIELDS = /^shipping_(country|state|postcode|city)$/;

const filled = (address?: Address): Partial<Address> => (address?.address_1 ? address : {});

export function CheckoutForm({ countries, defaultCountry, defaultStates, methods, buttonText, copyright }: Props) {
  const { cart, customer, ready, busy, send, refresh } = useStore();
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastAddress = useRef("");
  const [otherBilling, setOtherBilling] = useState(false);
  const [chosen, setChosen] = useState("");
  const [rates, setRates] = useState<Record<number, string>>({});
  const [state, setState] = useState<{ placing: boolean; error: string }>({ placing: false, error: "" });

  if (!ready) return <div className="wrap mt-11"><div className="skeleton h-120" aria-label="Loading checkout" /></div>;
  if (!cart?.lines.length) return state.placing ? <p className="wrap mt-11 text-center">Placing your order…</p> : <EmptyCart />;

  const available = methods.filter((method) => cart.payment_methods.includes(method.id));
  const payment = available.some((method) => method.id === chosen) ? chosen : available[0]?.id;
  const address = { ...filled(customer?.billing), ...filled(customer?.shipping), ...filled(cart.shipping_address) };
  const names = { first_name: customer?.first_name, last_name: customer?.last_name, phone: customer?.billing.phone, ...address };

  function updateRates(event: FormEvent<HTMLFormElement>) {
    if (!RATE_FIELDS.test((event.target as HTMLInputElement).name)) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (!form.current) return;
      const { country, state: region, postcode, city } = readAddress(new FormData(form.current), "shipping");
      const next = { country, state: region, postcode, city };
      if (JSON.stringify(next) === lastAddress.current) return;
      lastAddress.current = JSON.stringify(next);
      void send({ action: "address", shipping_address: next });
    }, 700);
  }

  async function placeOrder(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.placing) return;
    clearTimeout(timer.current);
    const data = new FormData(event.currentTarget);
    const shipping = readAddress(data, "shipping");
    const billing = otherBilling ? readAddress(data, "billing") : shipping;
    setState({ placing: true, error: "" });
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shipping_address: shipping,
          billing_address: { ...billing, email: String(data.get("email")).trim() },
          payment_method: payment,
          customer_note: String(data.get("note") ?? ""),
        }),
      });
      const result = await response.json();
      if (result.redirect) {
        if (result.external) window.location.assign(result.redirect);
        else {
          router.push(result.redirect);
          void refresh();
        }
        return;
      }
      setState({ placing: false, error: result.error });
    } catch {
      // The order may have gone through even though the answer was lost.
      setState({
        placing: false,
        error: "The connection was lost, so we could not confirm your order. Check your email for a confirmation before you try again.",
      });
    }
  }

  const lists = { countries, defaultCountry, defaultStates, placeholders: true };
  return (
    <form ref={form} onSubmit={placeOrder} onChange={updateRates} className="checkout-page">
      <div className="checkout-layout">
        <div className="checkout-layout__form">
          <section className="checkout-section">
            <div className="checkout-section__head">
              <h2 className="checkout-section__title">Contact</h2>
              {!customer && (
                <p className="checkout-section__aside">
                  Have an account? <Link href="/login?next=/checkout">Sign in</Link>
                </p>
              )}
            </div>
            <Field label="Email">
              <input type="email" name="email" required autoComplete="email" placeholder="Email" defaultValue={customer?.email || cart.billing.email || ""} className="field" />
            </Field>
          </section>

          <section className="checkout-section">
            <h2 className="checkout-section__title">Delivery</h2>
            <AddressFields prefix="shipping" value={names} {...lists} />
            <label className="check-row mt-4.5">
              <input type="checkbox" checked={otherBilling} onChange={(event) => setOtherBilling(event.target.checked)} />
              <span className="check-row__box" aria-hidden="true" />
              <span>Use a different billing address</span>
            </label>
          </section>

          {otherBilling && (
            <section className="checkout-section">
              <h2 className="checkout-section__title">Billing address</h2>
              <AddressFields prefix="billing" value={filled(customer?.billing)} {...lists} />
            </section>
          )}

          {cart.needs_shipping && (
            <fieldset className="checkout-section">
              <legend className="checkout-section__title">Shipping method</legend>
              {cart.rates.length ? (
                <ul className="option-list">
                  {cart.rates.map((rate) => {
                    const id = `rate-${rate.package_id}-${rate.rate_id}`;
                    return (
                      <li key={id} className="option">
                        <input
                          type="radio"
                          id={id}
                          name={`rate_${rate.package_id}`}
                          checked={busy && rates[rate.package_id] ? rates[rate.package_id] === rate.rate_id : rate.selected}
                          onChange={() => {
                            setRates({ [rate.package_id]: rate.rate_id });
                            void send({ action: "shipping", package_id: rate.package_id, rate_id: rate.rate_id }).then(() => setRates({}));
                          }}
                        />
                        <label htmlFor={id}>
                          {rate.name}
                          <span className="ml-auto">{rate.price ? money(rate.price, cart.currency) : "Free"}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-4 text-muted">We do not deliver to this address yet. Try another country or postal code.</p>
              )}
            </fieldset>
          )}

          <fieldset className="checkout-section checkout-section--payment">
            <legend className="checkout-section__title">Payment</legend>
            {available.length ? (
              <ul className="option-list">
                {available.map((method) => (
                  <li key={method.id} className="option">
                    <input type="radio" id={`pay-${method.id}`} name="payment" checked={method.id === payment} onChange={() => setChosen(method.id)} />
                    <label htmlFor={`pay-${method.id}`}>{method.title}</label>
                    {method.id === payment && method.description && <p className="option__text">{method.description}</p>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4">No payment method is available for this order.</p>
            )}
            <Field label="Order notes" optional>
              <textarea name="note" rows={3} placeholder="Order notes (optional)" className="field" />
            </Field>
            {state.error && (
              <p role="alert" className="notice is-error mt-6! mb-0!">
                {state.error}
              </p>
            )}
            <button className="btn place-order" disabled={state.placing || busy || !available.length || (cart.needs_shipping && !cart.rates.length)}>
              {state.placing ? "Placing order…" : buttonText}
            </button>
          </fieldset>
          <p className="checkout-layout__copyright">{copyright}</p>
        </div>

        <section aria-label="Order summary" className="checkout-layout__summary">
          <div className="order-summary order-summary__sticky">
            <ul className="order-summary__items">
              {cart.lines.map((line) => (
                <li key={line.key} className="order-summary__item">
                  <span className="order-summary__thumb">
                    {line.image && <Image src={line.image} alt="" width={137} height={137} sizes="137px" />}
                    <span className="order-summary__qty">
                      <span className="sr-only">Quantity </span>
                      {line.quantity}
                    </span>
                  </span>
                  <span className="order-summary__info">
                    <span className="order-summary__name">{line.name}</span>
                    {line.options.length > 0 && <span className="order-summary__meta">{line.options.map((option) => option.value).join(" / ")}</span>}
                  </span>
                  <span className="order-summary__price">{money(line.total, cart.currency)}</span>
                </li>
              ))}
            </ul>
            <CouponForm />
            <Totals cart={cart} />
          </div>
        </section>
      </div>
    </form>
  );
}
