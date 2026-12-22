"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import type { MenuItem } from "@/lib/types";
import { Icon } from "./icons";
import { NavMenu } from "./nav-menu";
import { useStore } from "./store-provider";

export function FooterMenu({ landing, inner }: { landing: MenuItem[]; inner: MenuItem[] }) {
  const home = usePathname() === "/";
  return <NavMenu items={home ? landing : inner} className={`footer-nav__list ${home ? "" : "lg:gap-x-[70px]!"}`} />;
}

const onScroll = (listener: () => void) => {
  window.addEventListener("scroll", listener, { passive: true });
  return () => window.removeEventListener("scroll", listener);
};

/** The home page header has no cart icon, so the cart floats there. */
export function FloatingButtons() {
  const home = usePathname() === "/";
  const { cart, setDrawerOpen } = useStore();
  const scrolled = useSyncExternalStore(onScroll, () => window.scrollY > 400, () => false);
  return (
    <div className="fab-group">
      {home && (
        <button type="button" className="cart-fab" aria-label={`Cart, ${cart?.count ?? 0} items`} onClick={() => setDrawerOpen(true)}>
          <Icon name="cart" size={24} />
          {Boolean(cart?.count) && (
            <span className="cart-fab__count" aria-hidden="true">
              {cart?.count}
            </span>
          )}
        </button>
      )}
      {scrolled && (
        <button type="button" className="to-top" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}>
          <Icon name="up" size={26} strokeWidth={1.4} />
        </button>
      )}
    </div>
  );
}
