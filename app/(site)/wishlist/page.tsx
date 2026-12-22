import type { Metadata } from "next";
import { PageHeading } from "@/components/page-heading";
import { Wishlist } from "@/components/saved-lists";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };

export default function WishlistPage() {
  return (
    <>
      <PageHeading title="Wishlist" />
      <Wishlist />
    </>
  );
}
