import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { localizeLinks, type PageMap } from "./links";
import type {
  CountryOption,
  FilterGroup,
  Menu,
  Page,
  Pagination,
  PaymentMethod,
  Product,
  ProductDetail,
  WpImage,
  WpLink,
} from "./types";
import { read, REST_ROOT, uncached, WP_ORIGIN } from "./wp";
import { decode, plainText } from "./format";

const slugPath = (path: string) => path.split("/").map(encodeURIComponent).join("/");

/* Pages and site content */

export async function getPages(): Promise<{ id: number; slug: string; title: string; path: string; modified: string }[]> {
  "use cache";
  cacheLife("content");
  cacheTag("content");
  const result = await read<{ id: number; slug: string; title: string; url: string; modified: string }[]>("pages?per_page=100");
  return (result?.data ?? []).map((page) => ({
    id: page.id,
    slug: page.slug,
    title: page.title,
    modified: page.modified,
    path: new URL(page.url, WP_ORIGIN).pathname.replace(/\/+$/, "") || "/",
  }));
}

async function pageMap(): Promise<PageMap> {
  return Object.fromEntries((await getPages()).map((page) => [String(page.id), page.path]));
}

export async function getPage(path: string): Promise<Page | null> {
  "use cache";
  cacheLife("content");
  cacheTag("content");
  const result = await read<Page>(`pages/${slugPath(path)}`);
  return result && localizeLinks(result.data, WP_ORIGIN, await pageMap());
}

export async function getFrontPage(): Promise<Page | null> {
  const front = (await getPages()).find((page) => page.path === "/");
  return getPage(front?.slug ?? "home");
}

export async function getPost(slug: string): Promise<Page | null> {
  "use cache";
  cacheLife("content");
  cacheTag("content");
  const result = await read<Page>(`posts/${slugPath(slug)}`);
  return result && localizeLinks(result.data, WP_ORIGIN, await pageMap());
}

export async function getMenus(): Promise<Menu[]> {
  "use cache";
  cacheLife("content");
  cacheTag("content");
  const result = await read<Menu[]>("menus?per_page=100");
  return localizeLinks(result?.data ?? [], WP_ORIGIN, await pageMap());
}

export type SiteOptions = {
  header_logo?: WpImage | false;
  footer_logo?: WpImage | false;
  newsletter_heading?: string;
  newsletter_content?: string;
  newsletter_image_left?: WpImage | false;
  newsletter_image_right?: WpImage | false;
  copyright?: string;
  global_features_list?: { icon: WpImage | false; title: string; text: string }[] | false;
  global_gallery_heading?: string;
  global_gallery_content?: string;
  global_gallery_images?: { image: WpImage | false; link: WpLink | "" }[] | false;
  shop_filters_heading?: string;
  shop_price_ranges?: { min: string; max: string }[] | false;
  shop_collections?: { link: WpLink }[] | false;
  sale_countdown_label?: string;
  low_stock_threshold?: string;
  low_stock_text?: string;
  delivery_label?: string;
  delivery_min_days?: string;
  delivery_max_days?: string;
  shipping_returns_text?: string;
  ask_question_link?: WpLink | null;
  payment_image?: WpImage | false;
  payment_heading?: string;
  free_shipping_threshold?: string;
  free_shipping_message?: string;
  free_shipping_reached?: string;
  account_image_signin?: WpImage | false;
  account_image_signup?: WpImage | false;
  account_terms_link?: WpLink | null;
  login_cta_button?: WpLink | null;
  header_menu_cta?: WpLink | null;
  checkout_button_text?: string;
  signin_heading?: string;
  signup_heading?: string;
  lost_heading?: string;
  lost_sent_heading?: string;
  reset_heading?: string;
  share_label?: string;
};

export async function getOptions(): Promise<SiteOptions> {
  "use cache";
  cacheLife("content");
  cacheTag("content");
  const result = await read<{ acf: SiteOptions | [] }[]>("options");
  const options: SiteOptions = Object.assign({}, ...(result?.data ?? []).map((page) => page.acf));
  options.copyright = options.copyright?.replace("{year}", String(new Date().getFullYear()));
  return localizeLinks(options, WP_ORIGIN, await pageMap());
}

export type Testimonial = { id: number; name: string; role: string; rating: number; quote: string; image: WpImage | null };

export async function getTestimonials(limit: number): Promise<Testimonial[]> {
  "use cache";
  cacheLife("content");
  cacheTag("content");
  const list = await read<{ slug: string }[]>(`testimonials?per_page=${limit}`);
  const items = await Promise.all(
    (list?.data ?? []).map((item) =>
      read<{
        id: number;
        title: string;
        content: string;
        image: WpImage | null;
        acf: { testimonial_role?: string; testimonial_rating?: string };
      }>(`testimonials/${slugPath(item.slug)}`),
    ),
  );
  return items.flatMap((item) =>
    item
      ? [
          {
            id: item.data.id,
            name: item.data.title,
            role: item.data.acf?.testimonial_role ?? "",
            rating: Number(item.data.acf?.testimonial_rating ?? 0),
            quote: plainText(item.data.content),
            image: item.data.image,
          },
        ]
      : [],
  );
}

/* Catalogue */

export async function getProducts(query: Record<string, string>): Promise<{ products: Product[]; pagination: Pagination }> {
  "use cache";
  cacheLife("catalog");
  cacheTag("products");
  const result = await read<Product[]>(`products?${new URLSearchParams(query)}`);
  return {
    products: result?.data ?? [],
    pagination: result?.pagination ?? { page: 1, per_page: 0, total: 0, total_pages: 0 },
  };
}

export async function getProduct(slug: string): Promise<ProductDetail | null> {
  "use cache";
  cacheLife("catalog");
  cacheTag("products");
  const result = await read<ProductDetail>(`products/${encodeURIComponent(slug)}`);
  return result && localizeLinks(result.data, WP_ORIGIN, await pageMap());
}

export async function getFilters(): Promise<FilterGroup[]> {
  "use cache";
  cacheLife("catalog");
  cacheTag("products");
  return (await read<FilterGroup[]>("filters"))?.data ?? [];
}

export type Review = { id: number; author: string; rating: number; date: string; text: string; verified: boolean };

/** Approved reviews, from WooCommerce's public API. */
export async function getReviews(productId: number): Promise<Review[]> {
  "use cache";
  cacheLife("catalog");
  cacheTag("products");
  const response = await fetch(uncached(`${REST_ROOT}/wc/store/v1/products/reviews?product_id=${productId}&per_page=10`), {
    signal: AbortSignal.timeout(20000),
  }).catch(() => null);
  // A product page still works without its reviews.
  if (!response?.ok) return [];
  const reviews: { id: number; reviewer: string; rating: number; date_created_gmt: string; review: string; verified: boolean }[] =
    await response.json();
  return reviews.map((review) => ({
    id: review.id,
    author: decode(review.reviewer),
    rating: review.rating,
    date: `${review.date_created_gmt}Z`,
    text: plainText(review.review),
    verified: review.verified,
  }));
}

/* Store settings */

export type StoreSettings = { currency: { code: string }; default_sorting: string; registration: boolean; coupons: boolean };

export async function getStore(): Promise<StoreSettings> {
  "use cache";
  cacheLife("content");
  cacheTag("content");
  const result = await read<StoreSettings>("store/general");
  if (!result) throw new Error("The store settings endpoint is missing in WP API Manager.");
  return result.data;
}

type Countries = { default: string; billing: (CountryOption & { states: CountryOption[] })[] };

async function countries(): Promise<Countries> {
  "use cache";
  cacheLife("content");
  cacheTag("content");
  const result = await read<Countries>("store/countries");
  return result?.data ?? { default: "", billing: [] };
}

export async function getCountries(): Promise<{ default: string; list: CountryOption[] }> {
  const data = await countries();
  return { default: data.default, list: data.billing.map(({ code, name }) => ({ code, name: decode(name) })) };
}

export async function getStates(country: string): Promise<CountryOption[]> {
  const states = (await countries()).billing.find((item) => item.code === country)?.states ?? [];
  // Countries without states can come with one empty entry.
  return states.filter((state) => state.name).map(({ code, name }) => ({ code, name: decode(name) }));
}

export async function getPaymentMethods(): Promise<PaymentMethod[]> {
  "use cache";
  cacheLife("content");
  cacheTag("content");
  return (await read<PaymentMethod[]>("store/payment-methods"))?.data ?? [];
}
