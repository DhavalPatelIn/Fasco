import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Modules } from "@/components/modules";
import { PageHeading } from "@/components/page-heading";
import { getPage, getPages, getPost } from "@/lib/data";

/** WordPress pages without their own route: Deals, New Arrivals, Packages and any page added later. */
const OWN_ROUTES = ["/", "/shop", "/cart", "/checkout", "/my-account", "/wishlist", "/compare"];

// Known addresses are built ahead and open at once. Only one added since the last build waits for its data.
export const instant = false;

export async function generateStaticParams() {
  const pages = (await getPages()).filter((page) => !OWN_ROUTES.includes(page.path));
  return pages.length ? pages.map((page) => ({ path: page.path.slice(1).split("/") })) : [{ path: ["none"] }];
}

async function find(path: string[]) {
  const decoded = path.map(decodeURIComponent);
  return (await getPage(decoded.join("/"))) ?? (decoded.length === 1 ? await getPost(decoded[0]) : null) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/[...path]">): Promise<Metadata> {
  const { path } = await params;
  const page = await find(path);
  return { title: page.title, description: page.seo.description || undefined, alternates: { canonical: `/${path.join("/")}` } };
}

export default async function WordPressPage({ params }: PageProps<"/[...path]">) {
  const page = await find((await params).path);
  return (
    <>
      {page.acf.hide_page_header ? <h1 className="sr-only">{page.title}</h1> : <PageHeading title={page.acf.page_heading || page.title} />}
      <Modules modules={page.acf.page_flexible_module} />
      {page.content && (
        <div className="wrap mt-12">
          <div className="prose mx-auto max-w-200" dangerouslySetInnerHTML={{ __html: page.content }} />
        </div>
      )}
    </>
  );
}
