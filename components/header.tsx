"use client";

import Form from "next/form";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useSavedList } from "@/lib/saved-list";
import type { MenuItem, WpImage } from "@/lib/types";
import { Icon } from "./icons";
import { NavMenu } from "./nav-menu";
import { SiteLogo } from "./site-logo";
import { useStore } from "./store-provider";

type Props = { items: MenuItem[]; logo: WpImage | null; login?: string; signup?: string };

/** The home page shows sign-in buttons, every other page shows the shop icons. */
export function Header({ items, logo, login = "Sign in", signup = "Sign Up" }: Props) {
  const pathname = usePathname();
  const landing = pathname === "/";
  const { cart, customer, setDrawerOpen } = useStore();
  const { ids } = useSavedList("wishlist");
  // Remember where a panel was opened: moving to another page closes it.
  const [panel, setPanel] = useState<{ name: "menu" | "search"; at: string } | null>(null);
  const open = panel?.at === pathname ? panel.name : null;
  const header = useRef<HTMLElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  useHideOnScroll(header, open !== null);

  useEffect(() => {
    if (!open) return;
    if (open === "search") searchInput.current?.focus();
    const key = (event: KeyboardEvent) => event.key === "Escape" && setPanel(null);
    const click = (event: MouseEvent) => !header.current?.contains(event.target as Node) && setPanel(null);
    window.addEventListener("keydown", key);
    document.addEventListener("click", click);
    return () => {
      window.removeEventListener("keydown", key);
      document.removeEventListener("click", click);
    };
  }, [open]);

  const toggle = (name: "menu" | "search") => setPanel(open === name ? null : { name, at: pathname });
  const account = customer ? "/my-account" : "/login";

  return (
    <header ref={header} className={`site-header site-header--${landing ? "landing" : "default"}`} style={{ viewTransitionName: "site-header" }}>
      <div className="wrap site-header__inner">
        <SiteLogo logo={logo} />

        <button type="button" className="nav-toggle" aria-controls="site-drawer" aria-expanded={open === "menu"} aria-label="Menu" onClick={() => toggle("menu")}>
          <Icon name="menu" size={24} strokeWidth={2} />
        </button>

        <div className={`site-drawer ${open === "menu" ? "is-open" : ""}`} id="site-drawer">
          <button type="button" className="site-drawer__close" aria-label="Close menu" onClick={() => setPanel(null)}>
            ×
          </button>
          <nav className="primary-nav" aria-label="Main">
            <NavMenu items={items} className="primary-nav__list" />
          </nav>
          <div className={`header-ctas ${landing ? "" : "lg:hidden"}`}>
            {customer ? (
              <Link href="/my-account" prefetch className="btn btn--sm header-ctas__btn">
                My account
              </Link>
            ) : (
              <>
                <Link href="/login" prefetch className="header-ctas__login">
                  {login}
                </Link>
                <Link href="/register" prefetch className="btn btn--sm header-ctas__btn">
                  {signup}
                </Link>
              </>
            )}
          </div>
        </div>

        {!landing && (
          <>
            <div className="header-tools">
              <button type="button" className="header-tools__btn" aria-expanded={open === "search"} aria-label="Search" onClick={() => toggle("search")}>
                <Icon name="search" />
              </button>
              <Link href={account} prefetch className="header-tools__btn header-tools__account" aria-label={customer ? "My account" : "Sign in"}>
                <Icon name="user" />
              </Link>
              <Link href="/wishlist" className="header-tools__btn" aria-label={`Wishlist, ${ids.length} saved`}>
                <Icon name="star" />
              </Link>
              <button type="button" className="header-tools__btn" aria-label={`Cart, ${cart?.count ?? 0} items`} onClick={() => setDrawerOpen(true)}>
                <Icon name="bag" />
                {Boolean(cart?.count) && (
                  <span className="cart-count" aria-hidden="true">
                    {cart?.count}
                  </span>
                )}
              </button>
            </div>
            {open === "search" && (
              <div className="header-search">
                <Form action="/shop" className="wrap header-search__form" onSubmit={() => setPanel(null)}>
                  <input ref={searchInput} type="search" name="s" required aria-label="Search products" placeholder="Search products…" />
                  <button className="btn btn--sm">Search</button>
                </Form>
              </div>
            )}
          </>
        )}
      </div>
    </header>
  );
}

/** Scrolling down moves the header out of the way, scrolling up brings it back. */
function useHideOnScroll(header: React.RefObject<HTMLElement | null>, keep: boolean) {
  const kept = useRef(keep);
  useEffect(() => {
    kept.current = keep;
  }, [keep]);

  useEffect(() => {
    const element = header.current;
    if (!element) return;
    let last = window.scrollY;
    let frame = 0;
    const offset = () => {
      const top = parseFloat(getComputedStyle(element).top) || 0;
      const height = element.classList.contains("is-hidden") ? 0 : Math.max(0, top + element.offsetHeight);
      document.documentElement.style.setProperty("--header-offset", `${height}px`);
    };
    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const moved = y - last;
      element.classList.toggle("is-stuck", y > 4);
      if (y <= element.offsetHeight || kept.current || element.contains(document.activeElement)) element.classList.remove("is-hidden");
      else if (Math.abs(moved) > 6) element.classList.toggle("is-hidden", moved > 0);
      if (Math.abs(moved) > 6 || y <= element.offsetHeight) last = y;
      offset();
    };
    const schedule = () => (frame ||= requestAnimationFrame(update));
    const show = () => {
      element.classList.remove("is-hidden");
      offset();
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    element.addEventListener("focusin", show);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      element.removeEventListener("focusin", show);
    };
  }, [header]);
}
