"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useActionState, useEffect, useState, type InputHTMLAttributes } from "react";
import { forgotPassword, login, register, resetPassword, type FormState } from "@/app/account-actions";
import { Icon } from "./icons";
import { useStore } from "./store-provider";

/** Matches the plugin's minimum. */
const MIN_PASSWORD = 12;

export function FormMessage({ state }: { state: FormState }) {
  const text = state.error || state.message;
  return (
    <div role="status" className="empty:hidden">
      {text && <p className={`notice ${state.error ? "is-error" : ""}`}>{text}</p>}
    </div>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & { name: string };

/** A password field with a button that shows what was typed. */
export function PasswordInput(props: InputProps) {
  const [visible, setVisible] = useState(false);
  return (
    <span className="pw-field">
      <input {...props} type={visible ? "text" : "password"} />
      <button type="button" className="pw-toggle inset-y-0!" aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible} onClick={() => setVisible(!visible)}>
        <Icon name={visible ? "eye-off" : "eye"} strokeWidth={1.7} />
      </button>
    </span>
  );
}

function AuthField({ label, ...props }: InputProps & { label: string }) {
  const input = { ...props, placeholder: label, "aria-label": label };
  return <div className="auth-field">{props.type === "password" ? <PasswordInput {...input} /> : <input {...input} />}</div>;
}

type FormAction = (state: FormState, form: FormData) => Promise<FormState>;

/**
 * Sign in, then move on. The header and cart show the account, so that loads first.
 * Next.js keeps visited pages in the background, so the form must not remember that it succeeded:
 * opening it again would send the visitor away once more.
 */
function useSignIn(submit: FormAction, next: string) {
  const router = useRouter();
  const { refresh } = useStore();
  return useActionState<FormState, FormData>(async (state, form) => {
    const result = await submit(state, form);
    if (!result.ok) return result;
    await refresh().catch(() => {});
    startTransition(() => router.replace(next));
    return {};
  }, {});
}

/** Changes each time the visitor leaves the page, so a finished form starts again on the next visit. */
function useVisit() {
  const [visit, setVisit] = useState(0);
  useEffect(() => () => setVisit((count) => count + 1), []);
  return visit;
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useSignIn(login, next);
  return (
    <form action={action} className="auth-form">
      <FormMessage state={state} />
      <AuthField label="Email" type="email" name="email" required autoComplete="username" defaultValue={state.values?.email} />
      <AuthField label="Password" type="password" name="password" required autoComplete="current-password" />
      <div className="auth-actions">
        <button className="btn btn--block auth-btn" disabled={pending}>
          {pending ? "Signing in…" : "Sign In"}
        </button>
        <Link href={next === "/my-account" ? "/register" : `/register?next=${encodeURIComponent(next)}`} className="auth-btn--outline">
          Register Now
        </Link>
      </div>
      <p className="auth-forgot">
        <Link href="/forgot-password">Forget Password?</Link>
      </p>
    </form>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const [state, action, pending] = useSignIn(register, next);
  return (
    <form action={action} className="auth-form">
      <FormMessage state={state} />
      <div className="grid gap-x-4.5 sm:grid-cols-2">
        <AuthField label="First Name" name="first_name" required autoComplete="given-name" defaultValue={state.values?.first_name} />
        <AuthField label="Last Name" name="last_name" required autoComplete="family-name" defaultValue={state.values?.last_name} />
        <AuthField label="Email Address" type="email" name="email" required autoComplete="username" defaultValue={state.values?.email} />
        <AuthField label="Phone Number" type="tel" name="phone" required autoComplete="tel" defaultValue={state.values?.phone} />
        <div className="sm:col-span-2">
          <AuthField label={`Password, at least ${MIN_PASSWORD} characters`} type="password" name="password" required minLength={MIN_PASSWORD} autoComplete="new-password" />
        </div>
      </div>
      <div className="auth-actions">
        <button className="btn btn--block auth-btn auth-btn--blue" disabled={pending}>
          {pending ? "Creating account…" : "Create Account"}
        </button>
      </div>
      <p className="auth-switch">
        Already have an account? <Link href={`/login?next=${encodeURIComponent(next)}`}>Login</Link>
      </p>
    </form>
  );
}

export function ForgotForm(props: { sentTitle: string }) {
  return <ForgotFields key={useVisit()} {...props} />;
}

function ForgotFields({ sentTitle }: { sentTitle: string }) {
  const [state, action, pending] = useActionState(forgotPassword, {});
  return (
    <form action={action} className="auth-form">
      {state.ok ? (
        <>
          <h2 className="h3">{sentTitle}</h2>
          <p className="auth-intro">{state.message}</p>
        </>
      ) : (
        <>
          <FormMessage state={state} />
          <AuthField label="Email Address" type="email" name="email" required autoComplete="username" defaultValue={state.values?.email} />
          <div className="auth-actions">
            <button className="btn btn--block auth-btn" disabled={pending}>
              {pending ? "Sending…" : "Send Reset Link"}
            </button>
          </div>
        </>
      )}
      <p className="auth-switch">
        <Link href="/login">Back to sign in</Link>
      </p>
    </form>
  );
}

export function ResetForm({ token }: { token: { key: string; id: string; login: string } }) {
  const [state, action, pending] = useActionState(resetPassword, {});
  if (state.ok) {
    return (
      <div className="auth-form">
        <FormMessage state={state} />
        <Link href="/login" className="btn btn--block auth-btn">
          Sign In
        </Link>
      </div>
    );
  }
  return (
    <form action={action} className="auth-form">
      <FormMessage state={state} />
      {Object.entries(token).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <AuthField label={`New password, at least ${MIN_PASSWORD} characters`} type="password" name="password" required minLength={MIN_PASSWORD} autoComplete="new-password" />
      <AuthField label="Confirm password" type="password" name="password2" required minLength={MIN_PASSWORD} autoComplete="new-password" />
      <div className="auth-actions">
        <button className="btn btn--block auth-btn" disabled={pending}>
          {pending ? "Saving…" : "Submit"}
        </button>
      </div>
    </form>
  );
}
