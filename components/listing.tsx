import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { colorPhotos } from "@/lib/color-photos";
import { PRODUCTS_PER_PAGE } from "@/lib/config";
import { getFilters, getOptions, getProducts, getStore } from "@/lib/data";
import { LinkPending } from "./link-pending";
import { GridSkeleton, ShopGrid } from "./product-card";
import { FilterPanel, ShopMain } from "./shop-layout";
import { SortSelect } from "./sort-select";

type Search = Record<string, string | string[] | undefined>;

const SORTS: Record<string, { label: string; query: Record<string, string> }> = {
  menu_order: { label: "Featured", query: { orderby: "menu_order", order: "ASC" } },
  popularity: { label: "Best selling", query: { orderby: "popularity", order: "DESC" } },
  rating: { label: "Top rated", query: { orderby: "rating", order: "DESC" } },
  date: { label: "Newest", query: { orderby: "date", order: "DESC" } },
  price: { label: "Price, low to high", query: { orderby: "price", order: "ASC" } },
  "price-desc": { label: "Price, high to low", query: { orderby: "price", order: "DESC" } },
};

const TAXONOMY = /^(product_(cat|brand|tag)|pa_[a-z0-9_-]+)$/;

/** Keep only the parameters the shop knows. */
function clean(search: Search): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(search)) {
    const text = (Array.isArray(value) ? value.join(",") : (value ?? "")).trim().slice(0, 200);
    if (!text) continue;
    if (TAXONOMY.test(key) || key === "s") result[key] = text;
    if ((key === "min_price" || key === "max_price") && /^\d+(\.\d+)?$/.test(text)) result[key] = text;
    if ((key === "on_sale" || key === "in_stock") && text === "true") result[key] = text;
    if (key === "orderby" && Object.hasOwn(SORTS, text)) result[key] = text;
    if (key === "page" && /^[1-9]\d{0,3}$/.test(text)) result[key] = text;
  }
  return result;
}

type ListingProps = {
  path: string;
  /** Fixed filter of this page, such as a category. */
  base?: Record<string, string>;
  searchParams: Promise<Search>;
};

export function Listing(props: ListingProps) {
  return (
    <Suspense fallback={<ListingSkeleton />}>
      <Results {...props} />
    </Suspense>
  );
}

function ListingSkeleton() {
  return (
    <div className="wrap shop-layout">
      <div className="skeleton hidden h-160 lg:block" />
      <div className="shop-main pt-14.5">
        <GridSkeleton count={9} />
      </div>
    </div>
  );
}

async function Results({ path, base = {}, searchParams }: ListingProps) {
  const active = clean(await searchParams);
  const [filters, options, store] = await Promise.all([getFilters(), getOptions(), getStore()]);

  const fallbackSort = Object.hasOwn(SORTS, store.default_sorting) ? store.default_sorting : "menu_order";
  const sort = active.orderby ?? fallbackSort;
  const { s, orderby: _orderby, ...rest } = active;
  void _orderby;
  const { products, pagination } = await getProducts({
    ...rest,
    ...base,
    ...(s ? { search: s } : {}),
    ...SORTS[sort].query,
    per_page: String(PRODUCTS_PER_PAGE),
  });

  const href = (changes: Record<string, string | null>) => {
    const next = { ...active, page: null as string | null, ...changes };
    const query = new URLSearchParams(Object.entries(next).filter((entry): entry is [string, string] => Boolean(entry[1])));
    return query.size ? `${path}?${query}` : path;
  };
  const values = (key: string) => (active[key] ? active[key].split(",") : []);
  const toggle = (key: string, slug: string) => {
    const current = values(key);
    return href({ [key]: (current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug]).join(",") });
  };

  const terms = (taxonomy: string) => (Object.hasOwn(base, taxonomy) ? [] : (filters.find((group) => group.taxonomy === taxonomy)?.terms ?? []));
  /** A link that switches one filter on or off. */
  const option = (key: string, slug: string) => ({ href: toggle(key, slug), scroll: false, rel: "nofollow", "aria-current": values(key).includes(slug) ? ("true" as const) : undefined });
  const on = (selected: boolean) => (selected ? "is-active" : undefined);

  const activeCount = Object.keys(active).filter((key) => key !== "orderby" && key !== "page").length;
  const sizes = terms("pa_size");
  const colors = terms("pa_color").filter((term) => term.acf?.swatch_color);
  const brands = terms("product_brand");
  const tags = terms("product_tag");
  const ranges = options.shop_price_ranges || [];
  const collections = (options.shop_collections || []).filter(({ link }) => link?.url);
  const current = href({});

  return (
    <div className="wrap shop-layout">
      <FilterPanel title={options.shop_filters_heading || "Filters"} count={activeCount}>
        <div className="shop-filters__head">
          <h2 className="shop-filters__title">{options.shop_filters_heading || "Filters"}</h2>
          {activeCount > 0 && (
            <Link href={path} scroll={false} className="shop-filters__clear">
              Clear all
              <LinkPending />
            </Link>
          )}
        </div>
        {sizes.length > 0 && (
          <FilterGroup title="Size">
            <ul className="filter-sizes">
              {sizes.map((term) => (
                <li key={term.id}>
                  <Link {...option("pa_size", term.slug)} className={`filter-size ${on(values("pa_size").includes(term.slug)) ?? ""}`}>
                    {term.name}
                    <LinkPending />
                  </Link>
                </li>
              ))}
            </ul>
          </FilterGroup>
        )}
        {colors.length > 0 && (
          <FilterGroup title="Colors" kind="colors">
            <ul className="filter-colors">
              {colors.map((term) => (
                <li key={term.id}>
                  <Link {...option("pa_color", term.slug)} title={term.name} className={`filter-color ${on(values("pa_color").includes(term.slug)) ?? ""}`} style={{ "--swatch": term.acf?.swatch_color }}>
                    <span className="sr-only">{term.name}</span>
                    <LinkPending />
                  </Link>
                </li>
              ))}
            </ul>
          </FilterGroup>
        )}
        {ranges.length > 0 && (
          <FilterGroup title="Prices" kind="prices">
            <ul className="filter-list">
              {ranges.map(({ min, max }) => {
                const selected = active.min_price === min && active.max_price === max;
                return (
                  <li key={min + max}>
                    <Link
                      href={href(selected ? { min_price: null, max_price: null } : { min_price: min, max_price: max })}
                      scroll={false}
                      rel="nofollow"
                      aria-current={selected ? "true" : undefined}
                      className={on(selected)}
                    >
                      ${min}-${max}
                      <LinkPending />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </FilterGroup>
        )}
        {brands.length > 0 && (
          <FilterGroup title="Brands" collapsible>
            <ul className="filter-inline">
              {brands.map((term) => (
                <li key={term.id}>
                  <Link {...option("product_brand", term.slug)} className={on(values("product_brand").includes(term.slug))}>
                    {term.name}
                    <LinkPending />
                  </Link>
                </li>
              ))}
            </ul>
          </FilterGroup>
        )}
        {collections.length > 0 && (
          <FilterGroup title="Collections" collapsible>
            <ul className="filter-list">
              {collections.map(({ link }) => (
                <li key={link.title}>
                  <Link href={link.url} scroll={false} className={on(link.url === current)}>
                    {link.title}
                    <LinkPending />
                  </Link>
                </li>
              ))}
            </ul>
          </FilterGroup>
        )}
        {tags.length > 0 && (
          <FilterGroup title="Tags" kind="tags">
            <ul className="filter-inline filter-inline--tags">
              {tags.map((term) => (
                <li key={term.id}>
                  <Link {...option("product_tag", term.slug)} className={on(values("product_tag").includes(term.slug))}>
                    {term.name}
                    <LinkPending />
                  </Link>
                </li>
              ))}
            </ul>
          </FilterGroup>
        )}
      </FilterPanel>

      <ShopMain
        sort={<SortSelect value={sort} options={Object.entries(SORTS).map(([value, { label }]) => ({ value, label, href: href({ orderby: value === fallbackSort ? null : value }) }))} />}
      >
        <p role="status" className={s ? "shop-search" : "sr-only"}>
          {pagination.total} {pagination.total === 1 ? "product" : "products"}
          {s && ` for “${s}”`}
        </p>
        {products.length ? (
          <ShopGrid products={products} photos={await colorPhotos(products)} morph eager={3} />
        ) : (
          <div className="products-empty">
            <p>No products match these filters.</p>
            <Link href={path} className="btn mt-6">
              Clear all filters
              <LinkPending />
            </Link>
          </div>
        )}
        {pagination.total_pages > 1 && (
          <nav aria-label="Pages" className="shop-pagination">
            <ul>
              {Array.from({ length: pagination.total_pages }, (_, index) => index + 1).map((page) => (
                <li key={page}>
                  <Link href={href({ page: page === 1 ? null : String(page) })} prefetch aria-current={page === pagination.page ? "page" : undefined} aria-label={`Page ${page}`} className="page-numbers">
                    {page}
                    <LinkPending />
                  </Link>
                </li>
              ))}
              {pagination.page < pagination.total_pages && (
                <li>
                  <Link href={href({ page: String(pagination.page + 1) })} prefetch aria-label="Next page" className="page-numbers">
                    »
                  </Link>
                </li>
              )}
            </ul>
          </nav>
        )}
      </ShopMain>
    </div>
  );
}

function FilterGroup({ title, kind, collapsible, children }: { title: string; kind?: string; collapsible?: boolean; children: ReactNode }) {
  const heading = <h3 className="filter-group__title">{title}</h3>;
  if (!collapsible) {
    return (
      <section className={`filter-group ${kind ? `filter-group--${kind}` : ""}`}>
        {heading}
        {children}
      </section>
    );
  }
  return (
    <details className="filter-group filter-group--collapsible" open>
      <summary>
        {heading}
        <svg width="12" height="14" viewBox="0 0 12 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
          <path d="M2 5l4 4 4-4" />
        </svg>
      </summary>
      {children}
    </details>
  );
}
