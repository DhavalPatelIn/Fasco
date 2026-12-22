import type { Metadata } from "next";
import { LoginForm } from "@/components/auth-forms";
import { AuthShell } from "@/components/auth-shell";
import { getOptions } from "@/lib/data";
import { safeNext } from "@/lib/session";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { signin_heading } = await getOptions();
  return (
    <AuthShell title={signin_heading || "Sign In"}>
      <Form searchParams={searchParams} />
    </AuthShell>
  );
}

async function Form({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  return <LoginForm next={safeNext((await searchParams).next)} />;
}
