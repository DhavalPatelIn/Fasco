"use client";

import Image from "next/image";
import { useRef, useState, ViewTransition, type ReactNode } from "react";
import type { ProductDetail, Variation, WpImage } from "@/lib/types";
import { Quantity } from "./cart-parts";
import { Countdown, DeliveryDates } from "./countdown";
import { Icon } from "./icons";
import { Price } from "./price";
import { CompareButton, ShareButton } from "./saved-buttons";
import { useStore } from "./store-provider";

export type ProductTexts = {
  saleLabel: string;
  lowStockAt: number;
  lowStockText: string;
  deliveryLabel: string;
  deliveryMin: number;
  deliveryMax: number;
  shippingHtml: string;
  ask: { title: string; url: string } | null;
  share: string;
};

/** An empty variation attribute means "any". */
const matches = (variation: Variation, selection: Record<string, string>) =>
  Object.entries(variation.attributes).every(([key, value]) => !value || !selection[key] || value === selection[key]);

export function ProductView({
  product,
  texts,
  heading,
  children,
}: {
  product: Pick<ProductDetail, "id" | "title" | "slug" | "image" | "gallery" | "price" | "stock" | "attributes" | "variations" | "product_type" | "acf" | "rating">;
  texts: ProductTexts;
  heading: ReactNode;
  children?: ReactNode;
}) {
  const { add } = useStore();
  const choices = product.attributes.filter((attribute) => attribute.variation);
  const [selection, setSelection] = useState<Record<string, string>>(() =>
    Object.fromEntries(choices.map((attribute) => [attribute.key, attribute.default]).filter(([, value]) => value)),
  );
  const [wanted, setWanted] = useState(1);
  const [asked, setAsked] = useState(false);

  const variable = product.product_type === "variable";
  const missing = choices.filter((attribute) => !selection[attribute.key]);
  const variation = variable && !missing.length ? product.variations.find((item) => matches(item, selection)) : undefined;
  const price = variation?.price ?? product.price;
  const stock = variation?.stock ?? product.stock;
  const max = stock.max_quantity && stock.max_quantity > 0 ? stock.max_quantity : 99;
  const quantity = Math.min(wanted, max);
  const unavailable = variable && !missing.length ? !variation?.stock.in_stock : !stock.in_stock;

  const colorImages = (product.acf?.color_galleries || []).find((set) => set.color && Object.values(selection).includes(set.color.slug))?.images || [];
  const gallery = colorImages.length ? colorImages : product.gallery.length ? product.gallery : product.image ? [product.image] : [];
  const own = variation?.image;
  const listed = own ? gallery.findIndex((image) => image.id === own.id) : -1;
  const images = own && listed < 0 && !colorImages.length ? [own, ...gallery] : gallery;

  function submit() {
    if (missing.length) return setAsked(true);
    if (unavailable) return;
    const labels = choices.map((attribute) => ({
      label: attribute.label,
      value: attribute.options.find((option) => option.slug === selection[attribute.key])?.name ?? "",
    }));
    add({
      id: variation?.id ?? product.id,
      name: product.title,
      slug: product.slug,
      image: (variation?.image ?? images[0] ?? product.image)?.url ?? "",
      price: price.current,
      currency: price.currency,
      quantity,
      options: labels,
      variation: variation ? Object.entries(variation.attributes).filter(([, value]) => !value).map(([key]) => ({ attribute: key, value: selection[key] })) : undefined,
    });
  }

  const low = stock.in_stock && stock.quantity !== null && stock.quantity > 0 && stock.quantity <= texts.lowStockAt && texts.lowStockText;
  const [before, after = ""] = texts.lowStockText.split("{qty}");
  const left = stock.quantity ?? 0;

  return (
    <div className="wrap product-detail">
      <Gallery key={`${own?.id}-${images.map((image) => image.id).join()}`} images={images} initial={Math.max(0, listed)} name={product.title} productId={product.id} />

      <div className="product-summary">
        {heading}

        <div className="product-summary__price" aria-live="polite">
          <Price price={price} className="price" />
          {price.on_sale && price.save_percent > 0 && <span className="save-badge">Save {price.save_percent}%</span>}
        </div>

        {price.on_sale && price.sale_ends_at && <Countdown key={price.sale_ends_at} end={price.sale_ends_at} heading={texts.saleLabel} labels={["days", "hours", "minutes", "seconds"]} compact />}

        {low && (
          <div className="stock-meter">
            <p className="stock-meter__text">
              {before}
              <strong>{left}</strong>
              {after}
            </p>
            <div className="stock-meter__bar" aria-hidden="true">
              <span style={{ width: `${Math.max(3, Math.round((left / (left + product.rating.total_sales)) * 100))}%` }} />
            </div>
          </div>
        )}

        <div className="product-summary__form">
          {choices.map((attribute) => {
            const swatches = attribute.options.some((option) => option.acf?.swatch_color);
            return (
              <fieldset key={attribute.key} className="variation-group">
                <legend className="variation-label">
                  {attribute.label}:{" "}
                  {attribute.options.find((option) => option.slug === selection[attribute.key])?.name ?? (asked && <span className="text-sale">Choose one</span>)}
                </legend>
                <div className={`variation-buttons ${swatches ? "variation-buttons--color" : ""}`}>
                  {attribute.options.map((option) => {
                    const others = { ...selection, [attribute.key]: option.slug };
                    const available = product.variations.some((item) => item.stock.in_stock && matches(item, others));
                    return (
                      <label
                        key={option.slug}
                        title={available ? option.name : `${option.name}, not available`}
                        className={`variation-btn ${available ? "" : "is-off"}`}
                        style={swatches ? { "--swatch": option.acf?.swatch_color } : undefined}
                      >
                        <input type="radio" name={attribute.key} value={option.slug} checked={selection[attribute.key] === option.slug} onChange={() => setSelection(others)} />
                        <span className={swatches ? "sr-only" : undefined}>{option.name}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}

          <div className="product-buy">
            <p className="product-summary__qty-label" aria-hidden="true">
              Quantity
            </p>
            <Quantity value={quantity} max={max} onChange={setWanted} label="Quantity" />
            <button type="button" className="add-to-cart" disabled={unavailable} onClick={submit}>
              {unavailable ? "Sold out" : "Add to cart"}
            </button>
          </div>
        </div>

        <ul className="product-tools">
          <li>
            <CompareButton id={product.id} />
          </li>
          {texts.ask && (
            <li>
              <a href={texts.ask.url}>
                <Icon name="question" />
                <span>{texts.ask.title}</span>
              </a>
            </li>
          )}
          <li>
            <ShareButton title={product.title} label={texts.share} />
          </li>
        </ul>

        <ul className="product-info">
          {texts.deliveryMax > 0 && (
            <li>
              <Icon name="truck" />
              <span>
                <strong>{texts.deliveryLabel}</strong> <DeliveryDates min={texts.deliveryMin} max={texts.deliveryMax} />
              </span>
            </li>
          )}
          {texts.shippingHtml && (
            <li>
              <Icon name="box" />
              <span dangerouslySetInnerHTML={{ __html: texts.shippingHtml }} />
            </li>
          )}
        </ul>
        {children}
      </div>
    </div>
  );
}

function Gallery({ images, initial, name, productId }: { images: WpImage[]; initial: number; name: string; productId: number }) {
  const [active, setActive] = useState(initial);
  const thumbs = useRef<HTMLUListElement>(null);
  const image = images[active];
  const show = (index: number) => {
    setActive(index);
    const list = thumbs.current;
    const thumb = list?.children[index] as HTMLElement | undefined;
    if (list && thumb) list.scrollTo({ top: thumb.offsetTop - list.offsetTop - list.clientHeight / 2 + thumb.clientHeight / 2, left: thumb.offsetLeft - list.offsetLeft - list.clientWidth / 2 + thumb.clientWidth / 2 });
  };
  const arrows = images.length > 6;
  return (
    <div className="product-gallery">
      {images.length > 1 && (
        <div className="product-gallery__nav">
          {arrows && <button type="button" className="gallery-arrow gallery-arrow--prev" aria-label="Previous photo" disabled={active === 0} onClick={() => show(active - 1)} />}
          <ul ref={thumbs} className="product-gallery__thumbs lg:flex-col" aria-label="Product photos">
            {images.map((item, index) => (
              <li key={item.id} className="flex-none">
                <button type="button" className="product-gallery__thumb" aria-label={`Photo ${index + 1} of ${images.length}`} aria-current={index === active} onClick={() => show(index)}>
                  <Image src={item.url} alt="" width={60} height={79} sizes="60px" />
                </button>
              </li>
            ))}
          </ul>
          {arrows && <button type="button" className="gallery-arrow gallery-arrow--next" aria-label="Next photo" disabled={active === images.length - 1} onClick={() => show(active + 1)} />}
        </div>
      )}
      <ViewTransition name={`product-${productId}`} share="morph" default="none">
        <div className="product-gallery__main">
          {image && (
            <Image
              key={image.id}
              src={image.url}
              alt={image.alt || name}
              width={image.width || 491}
              height={image.height || 655}
              sizes="(min-width: 64rem) 491px, (min-width: 48rem) 50vw, 100vw"
              // Some photos are tiny: enlarge those less, so they do not turn into a blur.
              className={`product-gallery__img ${image.width < 300 ? "object-contain! p-[22%]" : ""}`}
              loading="eager"
              fetchPriority="high"
            />
          )}
        </div>
      </ViewTransition>
    </div>
  );
}
