import type { Address } from "./types";

export const ADDRESS_FIELD_NAMES = ["first_name", "last_name", "company", "address_1", "address_2", "city", "state", "postcode", "country", "phone"] as const;

export function readAddress(form: FormData, prefix: string): Address {
  return Object.fromEntries(ADDRESS_FIELD_NAMES.map((name) => [name, String(form.get(`${prefix}_${name}`) ?? "").trim()])) as unknown as Address;
}
