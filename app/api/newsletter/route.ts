import { isSameOrigin } from "@/lib/store-api";
import { REST_ROOT } from "@/lib/wp";

/** Passes the sign-up to the site's Contact Form 7 newsletter form. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Not allowed." }, { status: 403 });

  const { email } = await request.json().catch(() => ({}));
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "Enter a valid email address." }, { status: 422 });
  }

  const id = process.env.NEWSLETTER_FORM_ID ?? "30";
  const form = new FormData();
  form.set("_wpcf7_unit_tag", `wpcf7-f${id}-o1`);
  form.set("your-email", email);
  const response = await fetch(`${REST_ROOT}/contact-form-7/v1/contact-forms/${id}/feedback`, {
    method: "POST",
    body: form,
    signal: AbortSignal.timeout(20000),
  }).catch(() => null);
  const result = await response?.json().catch(() => null);

  if (result?.status === "mail_sent") return Response.json({ message: result.message });
  return Response.json({ error: result?.message ?? "Sign-up is not available right now. Please try again later." }, { status: 422 });
}
