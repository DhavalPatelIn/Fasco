import type { Metadata } from "next";
import { Modules } from "@/components/modules";
import { getFrontPage } from "@/lib/data";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getFrontPage();
  return { description: page?.seo.description || undefined, alternates: { canonical: "/" } };
}

export default async function HomePage() {
  const page = await getFrontPage();
  return <Modules modules={page?.acf.page_flexible_module} />;
}
