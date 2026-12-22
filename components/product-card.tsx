import Image from "next/image";
import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import type { Product, WpImage } from "@/lib/types";
import { Stars } from "./icons";
import { Price } from "./price";
import { ShopCard, type ShopCardData } from "./shop-card";

/** The photo of each color, by product ID and color. */
export type ColorPhotos = Record<number, Record<string, WpImage>>;

const toCard = (product: Product, photos: ColorPhotos): ShopCardData => ({
  id: product.id,
  title: product.title,
  slug: product.slug,
  image: product.image,
  price: product.price,
  soldOut: !product.stock.in_stock,
  colors: product.attributes
    .flatMap((attribute) => attribute.options)
    .flatMap((option) => (option.acf?.swatch_color ? [{ slug: option.slug, name: option.name, swatch: option.acf.swatch_color, photo: photos[product.id]?.[option.slug] }] : [])),
});

type GridProps = { products: Product[]; photos?: ColorPhotos; morph?: boolean; eager?: number };

export function ShopGrid({ products, photos = {}, morph, eager = 0, action }: GridProps & { action?: (product: Product) => ReactNode }) {
  return (
    <ul className="shop-grid">
      {products.map((product, index) => (
        <li key={product.id} className="shop-grid__item">
          <ShopCard card={toCard(product, photos)} morph={morph} eager={index < eager} />
          {action?.(product)}
        </li>
      ))}
    </ul>
  );
}

/** One row or more, centered when a row is not full. */
export function ProductGridBlock({ products, photos = {}, columns = 4, morph, eager = 0 }: GridProps & { columns?: 3 | 4 }) {
  return (
    <ul className={`product-grid-block product-grid-block--${columns}`}>
      {products.map((product, index) => (
        <li key={product.id}>
          <ShopCard card={toCard(product, photos)} morph={morph} eager={index < eager} />
        </li>
      ))}
    </ul>
  );
}

const short = (count: number) => (count >= 1000 ? `${(count / 1000).toFixed(1).replace(".0", "")}k` : String(count));

/** The wide cards of the home page. */
export function ProductCards({ products, morph, almostGone }: { products: Product[]; morph?: boolean; almostGone: number }) {
  return (
    <ul className="product-grid">
      {products.map((product) => {
        const href = `/product/${product.slug}`;
        const brand = product.taxonomies.product_brand?.[0]?.name;
        const { in_stock, quantity } = product.stock;
        const photo = product.image && (
          <Image src={product.image.url} alt={product.image.alt || product.title} width={product.image.width} height={product.image.height} sizes="(min-width: 64rem) 22rem, (min-width: 37.5rem) 50vw, 100vw" className="product-card__img" />
        );
        return (
          <li key={product.id}>
            <article className="product-card">
              <Link href={href} prefetch className="product-card__media" tabIndex={-1} aria-label={product.title}>
                <span className="product-card__crop">
                  {morph && photo ? (
                    <ViewTransition name={`product-${product.id}`} share="morph" default="none">
                      {photo}
                    </ViewTransition>
                  ) : (
                    photo
                  )}
                </span>
              </Link>
              <div className="product-card__body">
                <div className="product-card__top">
                  <div className="product-card__names">
                    <h3 className="product-card__title">
                      <Link href={href} prefetch>
                        {product.title}
                      </Link>
                    </h3>
                    {brand && <p className="product-card__brand">{brand}</p>}
                  </div>
                  <Stars rating={product.rating.average} />
                </div>
                {product.rating.count > 0 && <p className="product-card__reviews">({short(product.rating.count)}) Customer Reviews</p>}
                <div className="product-card__bottom">
                  <Price price={product.price} className="product-card__price" />
                  {!in_stock ? (
                    <p className="product-card__stock">Sold Out</p>
                  ) : (
                    quantity !== null && quantity <= almostGone && <p className="product-card__stock">Almost Sold Out</p>
                  )}
                </div>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}

export function GridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="shop-grid" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div key={index}>
          <div className="skeleton aspect-302/403 rounded-none!" />
          <div className="skeleton mt-5 h-6 w-2/3" />
          <div className="skeleton mt-2 h-5 w-1/3" />
        </div>
      ))}
    </div>
  );
}
