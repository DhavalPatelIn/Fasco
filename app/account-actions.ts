"use server";

import { cookies } from "next/headers";
import { refresh } from "next/cache";
import { CUSTOMER_COOKIE, cookieOptions, customerApi } from "@/lib/session";
import { ADDRESS_FIELD_NAMES } from "@/lib/address";
import { wp } from "@/lib/wp";

export type FormState = { ok?: boolean; message?: string; error?: string; fields?: Record<string, string>; values?: Record<string, string> };

const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
/** Passwords are sent exactly as typed. */
const secret = (form: FormData, name: string) => String(form.get(name) ?? "");
const pick = (form: FormData, names: string[]) => Object.fromEntries(names.map((name) => [name, text(form, name)]));

type Session = { token: string; expires_at: string };

async function startSession(email: string, password: string) {
  const result = await wp<Session>("customer/login", { method: "POST", body: { email, password } });
  if (!result.data) return result.error;
  await keepSession(result.data);
  return "";
}

async function keepSession({ token, expires_at }: Session) {
  const seconds = Math.floor((Date.parse(expires_at) - Date.now()) / 1000);
  (await cookies()).set(CUSTOMER_COOKIE, token, cookieOptions(seconds > 0 ? seconds : 60 * 60 * 24));
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const error = await startSession(text(form, "email"), secret(form, "password"));
  return error ? { error, values: pick(form, ["email"]) } : { ok: true };
}

export async function register(_: FormState, form: FormData): Promise<FormState> {
  const values = pick(form, ["first_name", "last_name", "email", "phone"]);
  const password = secret(form, "password");
  const result = await wp("customer/register", { method: "POST", body: { ...values, password } });
  if (!result.ok) return { error: result.error, values };
  const error = await startSession(values.email, password);
  return error ? { error: `Your account is ready. ${error}`, values } : { ok: true };
}

export async function forgotPassword(_: FormState, form: FormData): Promise<FormState> {
  const result = await wp("customer/forgot-password", { method: "POST", body: { email: text(form, "email") } });
  return result.ok
    ? { ok: true, message: "If an account uses this email, a link to choose a new password is on its way." }
    : { error: result.error, values: pick(form, ["email"]) };
}

export async function resetPassword(_: FormState, form: FormData): Promise<FormState> {
  const password = secret(form, "password");
  if (password !== secret(form, "password2")) return { error: "The two passwords are different." };
  const result = await wp("customer/reset-password", { method: "POST", body: { ...pick(form, ["key", "id", "login"]), password } });
  return result.ok ? { ok: true, message: "Your password has changed. You can sign in now." } : { error: result.error };
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(CUSTOMER_COOKIE)?.value;
  if (token) await wp("customer/logout", { method: "POST", customer: token, body: {} }).catch(() => {});
  jar.delete(CUSTOMER_COOKIE);
}

export async function saveDetails(_: FormState, form: FormData): Promise<FormState> {
  const values = pick(form, ["first_name", "last_name", "email"]);
  const newPassword = secret(form, "new_password");
  const current = secret(form, "current_password");
  const result = await customerApi<Partial<Session>>("account", {
    ...values,
    ...(newPassword ? { new_password: newPassword } : {}),
    ...(current ? { current_password: current } : {}),
  });
  if (!result.ok) return { error: result.error, values };
  // A new password ends every session. WordPress returns a new one for this browser.
  if (result.data?.token) await keepSession(result.data as Session);
  refresh();
  return { ok: true, message: "Your details are saved.", values };
}

export async function saveAddress(type: "billing" | "shipping", _: FormState, form: FormData): Promise<FormState> {
  const values = Object.fromEntries(ADDRESS_FIELD_NAMES.map((name) => [name, text(form, `${type}_${name}`)]));
  const result = await customerApi(`addresses/${type}`, type === "billing" ? { ...values, email: text(form, "email") } : values);
  if (!result.ok) return { error: result.error, fields: result.fields, values };
  refresh();
  return { ok: true, message: "Address saved.", values };
}
