import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth-forms";
import { AuthShell } from "@/components/auth-shell";
import { getOptions } from "@/lib/data";
import { safeNext } from "@/lib/session";

export const metadata: Metadata = { title: "Create account", robots: { index: false } };

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const { signup_heading } = await getOptions();
  return (
    <AuthShell title={signup_heading || "Create Account"} photo="signup">
      <Form searchParams={searchParams} />
    </AuthShell>
  );
}

async function Form({ searchParams }: Pick<PageProps<"/register">, "searchParams">) {
  return <RegisterForm next={safeNext((await searchParams).next)} />;
}
