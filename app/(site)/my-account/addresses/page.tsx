import type { Metadata } from "next";
import { Suspense } from "react";
import { AddressForm } from "@/components/account-forms";
import { getCountries, getStates } from "@/lib/data";
import { getCustomer } from "@/lib/session";

export const metadata: Metadata = { title: "Addresses" };

export default function AddressesPage() {
  return (
    <Suspense fallback={<div className="skeleton h-120" />}>
      <Addresses />
    </Suspense>
  );
}

async function Addresses() {
  const [customer, countries] = await Promise.all([getCustomer(), getCountries()]);
  const lists = { countries: countries.list, defaultCountry: countries.default, defaultStates: await getStates(countries.default) };
  return (
    <>
      <h2 className="account-heading">Addresses</h2>
      <p className="account-lead">These addresses are used at checkout by default.</p>
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <section className="account-panel">
          <h3 className="mb-6!">Shipping address</h3>
          <AddressForm type="shipping" customer={customer} {...lists} />
        </section>
        <section className="account-panel">
          <h3 className="mb-6!">Billing address</h3>
          <AddressForm type="billing" customer={customer} {...lists} />
        </section>
      </div>
    </>
  );
}
