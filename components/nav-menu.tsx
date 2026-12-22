"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { MenuItem } from "@/lib/types";

/** A WordPress menu. An item with children opens them, an item without an address ("#") is shown as text. */
export function NavMenu({ items, className }: { items: MenuItem[]; className: string }) {
  const pathname = usePathname();
  // Remember where a list was opened: moving to another page closes it.
  const [opened, setOpened] = useState<{ id: number; at: string } | null>(null);
  const open = opened?.at === pathname ? opened.id : null;
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (open === null) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !list.current?.contains(event.target as Node)) setOpened(null);
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <ul ref={list} className={className}>
      {items.map((item) =>
        item.children.length ? (
          <li key={item.id} className={`menu-item-has-children ${open === item.id ? "is-open" : ""}`}>
            <button type="button" className="sub-menu-toggle sub-menu-toggle--label" aria-expanded={open === item.id} onClick={() => setOpened(open === item.id ? null : { id: item.id, at: pathname })}>
              {item.title}
              <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                <path d="M1 2.5l3 3 3-3" />
              </svg>
            </button>
            <ul className="sub-menu">
              {item.children.map((child) => (
                <li key={child.id}>
                  <MenuLink item={child} current={pathname === child.url} />
                </li>
              ))}
            </ul>
          </li>
        ) : (
          <li key={item.id}>
            <MenuLink item={item} current={pathname === item.url} />
          </li>
        ),
      )}
    </ul>
  );
}

function MenuLink({ item, current }: { item: MenuItem; current: boolean }) {
  if (item.url === "#") return <span className="inline-block py-2.5 leading-6">{item.title}</span>;
  return (
    <Link href={item.url} prefetch={item.url.startsWith("/")} aria-current={current ? "page" : undefined}>
      {item.title}
    </Link>
  );
}
