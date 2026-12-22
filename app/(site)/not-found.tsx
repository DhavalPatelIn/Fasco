import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="wrap section text-center">
      <h1 className="h2">We could not find that page</h1>
      <p className="section-intro mt-5">It may have moved, or the product is no longer sold.</p>
      <Link href="/shop" className="btn mt-8">
        Shop all products
      </Link>
    </div>
  );
}
