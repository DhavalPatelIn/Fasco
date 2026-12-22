import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountNav } from "@/components/account-nav";
import { PageHeading } from "@/components/page-heading";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

export default function AccountLayout({ children }: LayoutProps<"/my-account">) {
  return (
    <>
      <PageHeading title="My account" />
      <div className="wrap account-layout">
        <Suspense fallback={<div className="skeleton h-60" />}>
          <AccountNav />
        </Suspense>
        <div className="account-content">{children}</div>
      </div>
    </>
  );
}
