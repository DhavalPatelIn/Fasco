import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Listing } from "@/components/listing";
import { PageHeading } from "@/components/page-heading";
import { getFilters } from "@/lib/data";
import { plainText } from "@/lib/format";

const TAXONOMY = "product_cat";

const getTerms = async () => (await getFilters()).find((group) => group.taxonomy === TAXONOMY)?.terms ?? [];

// Known addresses are built ahead and open at once. Only one added since the last build waits for its data.
export const instant = false;

export async function generateStaticParams() {
  const terms = await getTerms();
  return terms.length ? terms.map(({ slug }) => ({ slug })) : [{ slug: "none" }];
}

async function getTerm(slug: string) {
  return (await getTerms()).find((term) => term.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/product-category/[slug]">): Promise<Metadata> {
  const term = await getTerm((await params).slug);
  return { title: term.name, description: plainText(term.description) || undefined, alternates: { canonical: `/product-category/${term.slug}` } };
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/product-category/[slug]">) {
  const term = await getTerm((await params).slug);
  return (
    <>
      <PageHeading title={term.name} crumbs={[{ label: "Shop", href: "/shop" }, { label: term.name }]} text={plainText(term.description)} />
      <Listing path={`/product-category/${term.slug}`} base={{ [TAXONOMY]: term.slug }} searchParams={searchParams} />
    </>
  );
}
