"use client";

import { useActionState, useEffect } from "react";
import { saveAddress, saveDetails } from "@/app/account-actions";
import type { CountryOption, Customer } from "@/lib/types";
import { AddressFields, Field } from "./address-fields";
import { FormMessage, PasswordInput } from "./auth-forms";
import { useStore } from "./store-provider";

export function DetailsForm({ customer }: { customer: Customer }) {
  const [state, action, pending] = useActionState(saveDetails, {});
  const { refresh } = useStore();
  // The account menu shows the name and email from the store.
  useEffect(() => {
    if (state.ok) refresh().catch(() => {});
  }, [state, refresh]);
  const value = { ...customer, ...state.values };
  return (
    <form action={action} className="account-fields">
      <Field label="First name" place="first">
        <input name="first_name" required autoComplete="given-name" defaultValue={value.first_name} className="field" />
      </Field>
      <Field label="Last name" place="last">
        <input name="last_name" required autoComplete="family-name" defaultValue={value.last_name} className="field" />
      </Field>
      <Field label="Email address">
        <input type="email" name="email" required autoComplete="email" defaultValue={value.email} className="field" />
      </Field>
      <fieldset className="account-panel account-fields">
        <legend className="px-2 font-display text-xl text-ink">Password change</legend>
        <Field label="New password, at least 12 characters" optional>
          <PasswordInput name="new_password" minLength={12} autoComplete="new-password" className="field" />
        </Field>
        <Field label="Current password, needed to change your email or password" optional>
          <PasswordInput name="current_password" autoComplete="current-password" className="field" />
        </Field>
      </fieldset>
      <FormMessage state={state} />
      <div>
        <button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}

type AddressProps = { type: "billing" | "shipping"; customer: Customer; countries: CountryOption[]; defaultCountry: string; defaultStates: CountryOption[] };

export function AddressForm({ type, customer, ...lists }: AddressProps) {
  const [state, action, pending] = useActionState(saveAddress.bind(null, type), {});
  return (
    <form action={action} className="grid gap-5">
      {type === "billing" && <input type="hidden" name="email" value={customer.billing.email || customer.email} />}
      <AddressFields key={JSON.stringify(state.values)} prefix={type} value={{ ...customer[type], ...state.values }} errors={state.fields} {...lists} />
      <FormMessage state={state} />
      <button type="submit" className="justify-self-start" disabled={pending}>
        {pending ? "Saving…" : "Save address"}
      </button>
    </form>
  );
}
