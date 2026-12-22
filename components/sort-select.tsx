"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";

export function SortSelect({ value, options }: { value: string; options: { value: string; label: string; href: string }[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(value);

  return (
    <label className="shop-sort">
      <span className="sr-only">Sort products</span>
      <select
        value={shown}
        aria-busy={pending}
        className="shop-sort__select field-sizing-content"
        onChange={(event) => {
          const next = options.find((option) => option.value === event.target.value);
          if (!next) return;
          startTransition(() => {
            setShown(next.value);
            router.push(next.href, { scroll: false });
          });
        }}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
