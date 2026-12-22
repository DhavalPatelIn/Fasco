import type { Metadata } from "next";
import { ForgotForm } from "@/components/auth-forms";
import { AuthShell } from "@/components/auth-shell";
import { getOptions } from "@/lib/data";

export const metadata: Metadata = { title: "Forgot password", robots: { index: false } };

export default async function ForgotPasswordPage() {
  const { lost_heading, lost_sent_heading } = await getOptions();
  return (
    <AuthShell title={lost_heading || "Forget Password"} center>
      <ForgotForm sentTitle={lost_sent_heading || "Check Your Email"} />
    </AuthShell>
  );
}
