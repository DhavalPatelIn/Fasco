"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { ADDRESS_FIELD_NAMES } from "@/lib/address";
import type { Address, CountryOption } from "@/lib/types";

type Props = {
  prefix: "shipping" | "billing";
  value: Partial<Address>;
  countries: CountryOption[];
  defaultCountry: string;
  defaultStates: CountryOption[];
  errors?: Record<string, string>;
  /** Show each label inside its field, as the checkout does. */
  placeholders?: boolean;
};

/** Address form fields. States load for the chosen country only, the full list is large. */
export function AddressFields({ prefix, value, countries, defaultCountry, defaultStates, errors = {}, placeholders }: Props) {
  const [country, setCountry] = useState(value.country || defaultCountry);
  const [loaded, setLoaded] = useState<{ country: string; states: CountryOption[] }>({ country: defaultCountry, states: defaultStates });
  const states = loaded.country === country ? loaded.states : null;

  useEffect(() => {
    if (loaded.country === country) return;
    let current = true;
    fetch(`/api/states/${country}`)
      .then((response) => response.json())
      .catch(() => [])
      .then((list: CountryOption[]) => current && setLoaded({ country, states: list }));
    return () => {
      current = false;
    };
  }, [country, loaded.country]);

  const input = (name: (typeof ADDRESS_FIELD_NAMES)[number], label: string, autoComplete: string, options: { required?: boolean; place?: Place; type?: string } = {}) => (
    <Field label={label} optional={!options.required} error={errors[name]} place={options.place}>
      <input
        name={`${prefix}_${name}`}
        type={options.type ?? "text"}
        defaultValue={value[name] ?? ""}
        required={options.required}
        autoComplete={`${prefix} ${autoComplete}`}
        aria-invalid={Boolean(errors[name])}
        placeholder={placeholders ? (options.required ? label : `${label} (optional)`) : undefined}
        className="field"
      />
    </Field>
  );

  return (
    <div className={placeholders ? "checkout-fields" : "account-fields"}>
      {input("first_name", "First name", "given-name", { required: true, place: "first" })}
      {input("last_name", "Last name", "family-name", { required: true, place: "last" })}
      <Field label="Country or region" error={errors.country}>
        <select name={`${prefix}_country`} defaultValue={value.country || defaultCountry} onChange={(event) => setCountry(event.target.value)} required autoComplete={`${prefix} country`} className="field">
          {countries.map((item) => (
            <option key={item.code} value={item.code}>
              {item.name}
            </option>
          ))}
        </select>
      </Field>
      {input("address_1", "Street address", "address-line1", { required: true })}
      {input("address_2", "Apartment, suite or unit", "address-line2")}
      {input("city", "City", "address-level2", { required: true, place: "first" })}
      {states?.length ? (
        <Field label="State or province" error={errors.state} place="last">
          <select key={country} name={`${prefix}_state`} defaultValue={states.some((item) => item.code === value.state) ? value.state : ""} required autoComplete={`${prefix} address-level1`} className="field">
            <option value="" disabled>
              {placeholders ? "State or province" : "Choose"}
            </option>
            {states.map((item) => (
              <option key={item.code} value={item.code}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>
      ) : (
        <Field label="State or province" optional error={errors.state} place="last">
          <input key={country} name={`${prefix}_state`} disabled={states === null} placeholder={placeholders ? "State or province (optional)" : undefined} className="field" autoComplete={`${prefix} address-level1`} />
        </Field>
      )}
      {input("postcode", "Postal code", "postal-code", { place: "first" })}
      {input("phone", "Phone", "tel", { type: "tel", place: "last" })}
    </div>
  );
}

/** Half of the row on wide screens. A field without a place takes the whole row. */
type Place = "first" | "last";

export function Field({ label, optional, error, place, children }: { label: string; optional?: boolean; error?: string; place?: Place; children: ReactNode }) {
  return (
    <label className={`form-row ${place ? `form-row-${place}` : ""}`}>
      <span className="form-label">
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </span>
      {children}
      {error && <span className="form-error">{error}</span>}
    </label>
  );
}
