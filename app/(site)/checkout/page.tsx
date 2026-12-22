import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { PageHeading } from "@/components/page-heading";
import { getCountries, getOptions, getPaymentMethods, getStates } from "@/lib/data";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const [countries, methods, options] = await Promise.all([getCountries(), getPaymentMethods(), getOptions()]);
  return (
    <>
      <PageHeading title="Checkout" crumbs={[]} />
      <CheckoutForm
        countries={countries.list}
        defaultCountry={countries.default}
        defaultStates={await getStates(countries.default)}
        methods={methods}
        buttonText={options.checkout_button_text || "Place order"}
        copyright={options.copyright}
      />
    </>
  );
}
