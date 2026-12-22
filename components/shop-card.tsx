"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, ViewTransition } from "react";
import type { Product, WpImage } from "@/lib/types";
import { Price } from "./price";

export type ShopCardData = Pick<Product, "id" | "title" | "slug" | "image" | "price"> & {
  soldOut: boolean;
  colors: { slug: string; name: string; swatch: string; photo?: WpImage }[];
};

const SIZES = "(min-width: 80rem) 20rem, (min-width: 48rem) 33vw, 50vw";

/** `morph` animates the photo into the product page. Use it for one grid per page: names must be unique. */
export function ShopCard({ card, morph, eager }: { card: ShopCardData; morph?: boolean; eager?: boolean }) {
  const [color, setColor] = useState("");
  const href = `/product/${card.slug}`;
  const image = card.colors.find((item) => item.slug === color)?.photo ?? card.image;
  const photo = image && (
    <Image
      key={image.url}
      src={image.url}
      alt={image.alt || card.title}
      width={image.width || 302}
      height={image.height || 403}
      sizes={SIZES}
      loading={eager ? "eager" : "lazy"}
      className={`shop-card__img ${image.width < 300 ? "object-contain! p-[18%]" : ""}`}
    />
  );
  return (
    <article className="shop-card">
      <Link href={href} prefetch className="shop-card__media" tabIndex={-1} aria-label={card.title}>
        {morph && photo ? (
          <ViewTransition name={`product-${card.id}`} share="morph" default="none">
            {photo}
          </ViewTransition>
        ) : (
          photo
        )}
        {card.soldOut && <span className="shop-card__badge">Sold Out</span>}
      </Link>
      <h3 className="shop-card__title">
        <Link href={href} prefetch>
          {card.title}
          {card.soldOut && <span className="sr-only">, sold out</span>}
        </Link>
      </h3>
      <Price price={card.price} className="shop-card__price" />
      {card.colors.length > 0 && (
        <ul className="shop-card__swatches" aria-label="Colors">
          {card.colors.map((item, index) => (
            <li key={item.slug} className="swatch-item">
              {item.photo ? (
                <button type="button" className={`swatch ${color === item.slug ? "is-active" : ""}`} style={{ "--swatch": item.swatch }} title={item.name} aria-label={`Show in ${item.name}`} aria-pressed={color === item.slug} onClick={() => setColor(item.slug)} />
              ) : (
                <span className={`swatch ${index ? "" : "is-first"}`} style={{ "--swatch": item.swatch }} title={item.name}>
                  <span className="sr-only">{item.name}</span>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
