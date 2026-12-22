"use client";

import { useId, useState, type ReactNode } from "react";
import { Icon } from "./icons";

/** On small screens the filters open under a button. */
export function FilterPanel({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      <button type="button" className="shop-filters-toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <Icon name="filter" size={18} />
        {title}
        {count > 0 && <span className="shop-filters-toggle__count">{count}</span>}
      </button>
      <aside id={id} className={`shop-filters ${open ? "is-open" : ""}`} aria-label={title}>
        {children}
      </aside>
    </>
  );
}

const VIEWS = [1, 2, 3, 4, 5];

/** The sorting, the products per row, and the products. */
export function ShopMain({ sort, children }: { sort: ReactNode; children: ReactNode }) {
  const [columns, setColumns] = useState(3);
  return (
    <div className="shop-main" data-cols={columns}>
      <div className="shop-toolbar">
        {sort}
        <div className="view-toggle" role="group" aria-label="Products per row">
          {VIEWS.map((count) => (
            <button key={count} type="button" className={`view-toggle__btn view-toggle__btn--${count}`} aria-pressed={columns === count} aria-label={count === 1 ? "List" : `${count} per row`} onClick={() => setColumns(count)}>
              <span className="view-toggle__icon" aria-hidden="true">
                {Array.from({ length: count === 1 ? 3 : count }, (_, index) => (
                  <i key={index} />
                ))}
              </span>
            </button>
          ))}
        </div>
      </div>
      {children}
    </div>
  );
}
