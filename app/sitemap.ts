import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";
import { getFilters, getPages, getProducts } from "@/lib/data";

const PRIVATE = ["/cart", "/checkout", "/my-account"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pages, filters, first] = await Promise.all([getPages(), getFilters(), getProducts({ per_page: "100" })]);
  const products = [...first.products];
  for (let page = 2; page <= first.pagination.total_pages; page++) {
    products.push(...(await getProducts({ per_page: "100", page: String(page) })).products);
  }
  const terms = (taxonomy: string, path: string) =>
    (filters.find((group) => group.taxonomy === taxonomy)?.terms ?? []).map((term) => ({ url: `${SITE_URL}/${path}/${term.slug}` }));

  return [
    ...pages.filter((page) => !PRIVATE.includes(page.path)).map((page) => ({ url: SITE_URL + page.path, lastModified: page.modified })),
    ...terms("product_cat", "product-category"),
    ...terms("product_brand", "brand"),
    ...products.map((product) => ({ url: `${SITE_URL}/product/${product.slug}`, lastModified: product.modified })),
  ];
}
