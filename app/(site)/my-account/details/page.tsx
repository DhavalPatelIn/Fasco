import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailsForm } from "@/components/account-forms";
import { getCustomer } from "@/lib/session";

export const metadata: Metadata = { title: "Account details" };

export default function DetailsPage() {
  return (
    <>
      <h2 className="account-heading">Account details</h2>
      <Suspense fallback={<div className="skeleton h-80" />}>
        <Details />
      </Suspense>
    </>
  );
}

async function Details() {
  return <DetailsForm customer={await getCustomer()} />;
}
