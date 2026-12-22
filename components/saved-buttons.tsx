"use client";

import Link from "next/link";
import { useState } from "react";
import { LIST_LIMIT, useSavedList } from "@/lib/saved-list";
import { Icon } from "./icons";

export function WishlistButton({ id, name, className = "" }: { id: number; name: string; className?: string }) {
  const { has, toggle } = useSavedList("wishlist");
  const saved = has(id);
  return (
    <button type="button" className={`wishlist-btn ${className}`} aria-pressed={saved} aria-label={`Save ${name} to wishlist`} onClick={() => toggle(id)}>
      <Icon name="star" />
    </button>
  );
}

export function CompareButton({ id }: { id: number }) {
  const { has, toggle, ids } = useSavedList("compare");
  const [full, setFull] = useState(false);
  const added = has(id);
  return (
    <>
      <button type="button" aria-pressed={added} onClick={() => setFull(!toggle(id))}>
        <Icon name={added ? "check" : "compare"} />
        <span>{added ? "Added to compare" : "Compare"}</span>
      </button>
      <span role="status" className="product-tools__status">
        {added ? (
          <Link href="/compare">
            View {ids.length} {ids.length === 1 ? "product" : "products"}
          </Link>
        ) : (
          full && `You can compare up to ${LIST_LIMIT.compare} products. Remove one first.`
        )}
      </span>
    </>
  );
}

export function ShareButton({ title, label }: { title: string; label: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = window.location.href;
    if (navigator.share) return navigator.share({ title, url }).catch(() => {});
    await navigator.clipboard?.writeText(url).then(() => setCopied(true), () => {});
  }
  return (
    <button type="button" onClick={share}>
      <Icon name={copied ? "check" : "share"} />
      <span aria-live="polite">{copied ? "Link copied" : label}</span>
    </button>
  );
}
