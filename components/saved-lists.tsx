"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { useSavedList, type SavedListName } from "@/lib/saved-list";
import type { Product } from "@/lib/types";
import { Stars } from "./icons";
import { Price } from "./price";
import { GridSkeleton, ShopGrid } from "./product-card";

function useProducts(name: SavedListName) {
  const { ids, toggle } = useSavedList(name);
  const [loaded, setLoaded] = useState<Product[]>([]);
  const [asked, setAsked] = useState("");
  const [failed, setFailed] = useState(false);
  const missing = ids.filter((id) => !loaded.some((product) => product.id === id)).join(",");

  useEffect(() => {
    if (!missing) return;
    let current = true;
    fetch(`/api/products?include=${missing}`)
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((products: Product[]) => current && (setLoaded((known) => [...known, ...products]), setAsked(missing)))
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, [missing]);

  return {
    products: ids.flatMap((id) => loaded.find((product) => product.id === id) ?? []),
    // An ID that stays missing after asking belongs to a product that is gone.
    loading: Boolean(missing) && asked !== missing && !failed,
    failed,
    toggle,
  };
}

const Empty = ({ text }: { text: string }) => (
  <div className="saved-list__empty">
    <p>{text}</p>
    <Link href="/shop" className="btn">
      Go to shop
    </Link>
  </div>
);

const RemoveButton = ({ product, onRemove }: { product: Product; onRemove: (id: number) => unknown }) => (
  <button type="button" className="saved-remove" onClick={() => onRemove(product.id)} aria-label={`Remove ${product.title}`}>
    Remove
  </button>
);

const Loading = () => (
  <div data-cols="4">
    <GridSkeleton count={4} />
  </div>
);

export function Wishlist() {
  const { products, loading, failed, toggle } = useProducts("wishlist");
  return (
    <div className="wrap saved-list">
      {loading ? (
        <Loading />
      ) : failed ? (
        <p role="alert">We could not load your wishlist. Reload the page to try again.</p>
      ) : products.length ? (
        <div data-cols="4">
          <ShopGrid products={products} morph action={(product) => <RemoveButton product={product} onRemove={toggle} />} />
        </div>
      ) : (
        <Empty text="Your wishlist is empty. Tap the star on a product to save it here." />
      )}
    </div>
  );
}

export function Compare() {
  const list = useProducts("compare");
  return (
    <div className="wrap saved-list">
      {list.loading ? (
        <Loading />
      ) : list.failed ? (
        <p role="alert">We could not load these products. Reload the page to try again.</p>
      ) : list.products.length ? (
        <CompareTable products={list.products} onRemove={list.toggle} />
      ) : (
        <Empty text="No products to compare yet. Use Compare on a product page to add up to 4." />
      )}
    </div>
  );
}

function CompareTable({ products, onRemove }: { products: Product[]; onRemove: (id: number) => unknown }) {
  const terms = (product: Product, key: string) => product.taxonomies[key]?.map((term) => term.name).join(", ") || "Not listed";
  const rows: [string, (product: Product) => ReactNode][] = [
    ["Price", (product) => <Price key="price" price={product.price} />],
    [
      "Rating",
      (product) =>
        product.rating.average ? (
          <>
            <Stars rating={product.rating.average} size={15} /> <span className="compare-table__count">({product.rating.count})</span>
          </>
        ) : (
          "Not rated yet"
        ),
    ],
    ["Brand", (product) => terms(product, "product_brand")],
    ["Size", (product) => terms(product, "pa_size")],
    ["Color", (product) => terms(product, "pa_color")],
    ["Availability", (product) => (product.stock.in_stock ? "In stock" : "Sold out")],
  ];
  return (
    <div className="compare-table-wrap">
      <table className="compare-table">
        <thead>
          <tr>
            <td className="compare-table__corner" />
            {products.map((product) => (
              <th key={product.id} scope="col" className="compare-table__product">
                <Link href={`/product/${product.slug}`} className="compare-table__media" tabIndex={-1} aria-label={product.title}>
                  {product.image && <Image src={product.image.url} alt="" width={200} height={267} sizes="200px" />}
                </Link>
                <Link href={`/product/${product.slug}`} className="compare-table__name">
                  {product.title}
                </Link>
                <RemoveButton product={product} onRemove={onRemove} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, cell]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {products.map((product) => (
                <td key={product.id}>{cell(product)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
