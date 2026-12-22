import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Stars } from "@/components/icons";
import { Modules } from "@/components/modules";
import { ProductGridBlock } from "@/components/product-card";
import { ProductView } from "@/components/product-view";
import { WishlistButton } from "@/components/saved-buttons";
import { colorPhotos } from "@/lib/color-photos";
import { SITE_NAME, SITE_URL } from "@/lib/config";
import { getOptions, getPage, getProduct, getProducts, getReviews } from "@/lib/data";
import { longDate, plainText } from "@/lib/format";
import type { ProductDetail } from "@/lib/types";

// Known addresses are built ahead and open at once. Only one added since the last build waits for its data.
export const instant = false;

/** The sections of the shop page that also stand under a product. */
const SHARED = ["featured_product_slider_module", "features_module"];

export async function generateStaticParams() {
  const { products } = await getProducts({ per_page: "100", orderby: "popularity", order: "DESC" });
  return products.length ? products.map(({ slug }) => ({ slug })) : [{ slug: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const product = (await getProduct((await params).slug)) ?? notFound();
  const description = product.seo.description || plainText(product.short_description || product.content).slice(0, 160);
  return {
    title: product.title,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: { title: product.title, description, images: product.image ? [product.image.url] : [] },
  };
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const product = (await getProduct((await params).slug)) ?? notFound();
  const category = product.taxonomies.product_cat?.[0];
  const brand = product.taxonomies.product_brand?.[0];
  const [options, reviews, related, shop] = await Promise.all([
    getOptions(),
    getReviews(product.id),
    category ? getProducts({ product_cat: category.slug, orderby: "popularity", order: "DESC", per_page: "5" }) : null,
    getPage("shop"),
  ]);
  const others = related?.products.filter((item) => item.id !== product.id).slice(0, 4) ?? [];
  const payment = options.payment_image;
  const description = product.content || product.short_description;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(product) }} />
      <ProductView
        product={{
          id: product.id,
          title: product.title,
          slug: product.slug,
          image: product.image,
          gallery: product.gallery,
          price: product.price,
          stock: product.stock,
          attributes: product.attributes,
          variations: product.variations,
          product_type: product.product_type,
          rating: product.rating,
          acf: { color_galleries: product.acf?.color_galleries },
        }}
        texts={{
          saleLabel: options.sale_countdown_label || "Sale ends in",
          lowStockAt: Number(options.low_stock_threshold ?? 0),
          lowStockText: options.low_stock_text ?? "",
          deliveryLabel: options.delivery_label || "Estimated delivery:",
          deliveryMin: Number(options.delivery_min_days ?? 0),
          deliveryMax: Number(options.delivery_max_days ?? 0),
          shippingHtml: options.shipping_returns_text ?? "",
          ask: options.ask_question_link || null,
          share: options.share_label || "Share",
        }}
        heading={
          <>
            {brand && (
              <Link href={`/brand/${brand.slug}`} className="product-summary__brand hover:underline">
                {brand.name}
              </Link>
            )}
            <div className="product-summary__head">
              <h1 className="product-summary__title">{product.title}</h1>
              <WishlistButton id={product.id} name={product.title} />
            </div>
            {product.rating.average > 0 && (
              <a href="#reviews" className="product-summary__rating">
                <Stars rating={product.rating.average} size={15} />
                <span>({product.rating.count.toLocaleString("en-US")})</span>
              </a>
            )}
          </>
        }
      >
        {payment && (
          <div className="payment-box">
            <Image src={payment.url} alt={payment.alt} width={payment.width} height={payment.height} className="payment-box__img" />
            <p className="payment-box__title">{options.payment_heading}</p>
          </div>
        )}
      </ProductView>

      {(description || reviews.length > 0) && (
        <section className="section wrap grid gap-x-15 gap-y-12 lg:grid-cols-2">
          {description && (
            <div>
              <h2 className="h3">Description</h2>
              <div className="prose mt-5" dangerouslySetInnerHTML={{ __html: description }} />
            </div>
          )}
          {reviews.length > 0 && (
            <div id="reviews">
              <h2 className="h3">Reviews</h2>
              <ul className="mt-5 grid gap-6">
                {reviews.map((review) => (
                  <li key={review.id} className="border-b border-line pb-6 last:border-0">
                    <Stars rating={review.rating} size={15} />
                    <p className="mt-2">{review.text}</p>
                    <p className="mt-1 text-sm text-muted">
                      {review.author}, {longDate(review.date)}
                      {review.verified && ", verified buyer"}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {others.length > 0 && (
        <section className="section wrap">
          <div className="section-head">
            <h2 className="h2">You May Also Like</h2>
          </div>
          <ProductGridBlock products={others} photos={await colorPhotos(others)} />
        </section>
      )}
      <Modules modules={(shop?.acf.page_flexible_module || []).filter((module) => SHARED.includes(module.acf_fc_layout))} />
    </>
  );
}

function jsonLd(product: ProductDetail) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: plainText(product.content),
    image: product.gallery.map((image) => image.url),
    sku: product.sku || String(product.id),
    brand: { "@type": "Brand", name: product.taxonomies.product_brand?.[0]?.name ?? SITE_NAME },
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/product/${product.slug}`,
      price: product.price.current,
      priceCurrency: product.price.currency,
      availability: `https://schema.org/${product.stock.in_stock ? "InStock" : "OutOfStock"}`,
    },
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
