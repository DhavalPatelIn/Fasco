import type { Metadata } from "next";
import { Listing } from "@/components/listing";
import { Modules } from "@/components/modules";
import { PageHeading } from "@/components/page-heading";
import { getPage } from "@/lib/data";

export const metadata: Metadata = { title: "Shop", alternates: { canonical: "/shop" } };

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  const page = await getPage("shop");
  const title = page?.acf.page_heading || "Shop";
  return (
    <>
      <PageHeading title={title} />
      <Listing path="/shop" searchParams={searchParams} />
      <Modules modules={page?.acf.page_flexible_module} />
    </>
  );
}
