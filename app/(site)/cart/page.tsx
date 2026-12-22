import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";
import { PageHeading } from "@/components/page-heading";

export const metadata: Metadata = { title: "Cart", robots: { index: false } };

export default function CartPage() {
  return (
    <>
      <PageHeading title="Shopping Cart" />
      <CartView />
    </>
  );
}
