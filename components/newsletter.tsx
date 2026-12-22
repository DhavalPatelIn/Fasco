"use client";

import { useState, type SubmitEvent } from "react";

export function NewsletterForm() {
  const [state, setState] = useState<{ busy?: boolean; error?: string; message?: string }>({});

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setState({ busy: true });
    const result = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: new FormData(form).get("email") }),
    })
      .then((response) => response.json())
      .catch(() => ({ error: "We could not reach the store. Check your connection and try again." }));
    setState(result);
    if (result.message) form.reset();
  }

  return (
    <div className="newsletter-form">
      <form onSubmit={submit}>
        <p>
          <label>
            <span className="sr-only">Email address</span>
            <input type="email" name="email" required autoComplete="email" placeholder="michael@ymail.com" aria-invalid={Boolean(state.error)} />
          </label>
        </p>
        <button type="submit" disabled={state.busy}>
          {state.busy ? "Subscribing…" : "Subscribe Now"}
        </button>
      </form>
      <p role="status" className={`mt-5! empty:hidden ${state.error ? "text-sale" : "rounded-lg bg-[#1e7b34] px-4.5 py-3 text-[15px] text-white"}`}>
        {state.error ?? state.message}
      </p>
    </div>
  );
}
