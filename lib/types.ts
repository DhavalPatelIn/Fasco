export type WpImage = { id: number; url: string; alt: string; width: number; height: number };
export type WpLink = { title: string; url: string; target?: string };
export type Term = { id: number; name: string; slug: string; taxonomy?: string };

export type Price = {
  current: number;
  max: number;
  regular: number;
  currency: string;
  on_sale: boolean;
  save_percent: number;
  sale_ends_at: string | null;
};

export type Stock = {
  in_stock: boolean;
  purchasable: boolean;
  quantity: number | null;
  max_quantity: number | null;
  backorders: boolean;
};

export type Attribute = {
  key: string;
  label: string;
  variation: boolean;
  default: string;
  options: { id: number; name: string; slug: string; acf?: { swatch_color?: string } }[];
};

export type Variation = {
  id: number;
  attributes: Record<string, string>;
  price: Price;
  stock: Stock;
  image: WpImage | null;
};

export type Product = {
  id: number;
  title: string;
  slug: string;
  modified?: string;
  image: WpImage | null;
  taxonomies: Record<string, Term[]>;
  product_type: string;
  price: Price;
  stock: Stock;
  rating: { average: number; count: number; total_sales: number };
  attributes: Attribute[];
  variations: Variation[];
};

export type Seo = { title: string; description: string; image: string };

export type ProductDetail = Product & {
  sku: string;
  content: string;
  excerpt: string;
  short_description: string;
  gallery: WpImage[];
  seo: Seo;
  acf: { color_galleries?: { color: Term | false; images: WpImage[] | false }[] | false };
};

export type Pagination = { page: number; per_page: number; total: number; total_pages: number };

export type TermWithMeta = Term & {
  count: number;
  description: string;
  image: WpImage | null;
  acf: { swatch_color?: string };
};
export type FilterGroup = { taxonomy: string; label: string; terms: TermWithMeta[] };

/** One ACF flexible content row. Fields depend on the layout. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Module = { acf_fc_layout: string } & Record<string, any>;

export type Page = {
  id: number;
  title: string;
  slug: string;
  url: string;
  content: string;
  modified: string;
  image: WpImage | null;
  seo: Seo;
  acf: { page_flexible_module?: Module[] | false; page_heading?: string; hide_page_header?: boolean };
};

export type MenuItem = { id: number; title: string; url: string; target: string; children: MenuItem[] };
export type Menu = { slug: string; locations: string[]; items: MenuItem[] };

export type Address = {
  first_name: string;
  last_name: string;
  company?: string;
  address_1: string;
  address_2?: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
  email?: string;
  phone?: string;
};

export type Customer = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  display_name: string;
  billing: Address;
  shipping: Address;
};

export type CartLine = {
  key: string;
  id: number;
  name: string;
  slug: string;
  image: string;
  quantity: number;
  max: number;
  price: number;
  regular: number;
  total: number;
  options: { label: string; value: string }[];
};

export type ShippingRate = { package_id: number; rate_id: string; name: string; price: number; selected: boolean };

export type Cart = {
  currency: string;
  count: number;
  lines: CartLine[];
  coupons: { code: string; discount: number }[];
  fees: { name: string; total: number }[];
  subtotal: number;
  discount: number;
  shipping: number | null;
  tax: number;
  total: number;
  needs_shipping: boolean;
  rates: ShippingRate[];
  payment_methods: string[];
  billing: Address;
  shipping_address: Address;
  errors: string[];
};

export type OrderSummary = {
  id: number;
  number: string;
  date: string;
  status: string;
  status_label: string;
  currency: string;
  total: number;
  item_count: number;
};

export type OrderDetail = OrderSummary & {
  items: {
    name: string;
    slug: string;
    quantity: number;
    subtotal: number;
    meta: { label: string; value: string }[];
    image: WpImage | null;
  }[];
  totals: { key: string; label: string; value: string }[];
  billing: Address;
  shipping: Address;
  payment_method: {
    id: string;
    title: string;
    instructions: string;
    bank_accounts: Record<string, string>[];
  };
  needs_payment: boolean;
};

export type CountryOption = { code: string; name: string };
export type PaymentMethod = { id: string; title: string; description: string };
