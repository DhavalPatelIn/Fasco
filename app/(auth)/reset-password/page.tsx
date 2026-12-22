import type { Metadata } from "next";
import Link from "next/link";
import { ResetForm } from "@/components/auth-forms";
import { AuthShell } from "@/components/auth-shell";
import { getOptions } from "@/lib/data";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false }, referrer: "no-referrer" };

export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const { reset_heading } = await getOptions();
  return (
    <AuthShell title={reset_heading || "Enter Your New Password"} center>
      <Form searchParams={searchParams} />
    </AuthShell>
  );
}

async function Form({ searchParams }: Pick<PageProps<"/reset-password">, "searchParams">) {
  const query = await searchParams;
  const value = (name: string) => (typeof query[name] === "string" ? query[name] : "");
  if (!value("key")) {
    return (
      <p className="auth-intro">
        This link is not complete.{" "}
        <Link href="/forgot-password" className="link">
          Ask for a new one
        </Link>
      </p>
    );
  }
  return <ResetForm token={{ key: value("key"), id: value("id"), login: value("login") }} />;
}
