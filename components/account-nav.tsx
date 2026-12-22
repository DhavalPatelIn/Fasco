"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { logout } from "@/app/account-actions";
import { Icon, type IconName } from "./icons";
import { useStore } from "./store-provider";

const LINKS: [href: string, label: string, icon: IconName][] = [
  ["/my-account", "Dashboard", "grid"],
  ["/my-account/orders", "Orders", "bag"],
  ["/my-account/addresses", "Addresses", "pin"],
  ["/my-account/details", "Account details", "user"],
  ["/wishlist", "Wishlist", "star"],
];

export function AccountNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { refresh, customer } = useStore();
  const [pending, startTransition] = useTransition();
  const signOut = () =>
    startTransition(async () => {
      await logout();
      await refresh();
      router.replace("/");
    });

  const name = customer ? `${customer.first_name} ${customer.last_name}`.trim() || customer.display_name : "";

  return (
    <nav className="account-nav" aria-label="Account">
      <div className="account-nav__user">
        <span className="account-nav__avatar" aria-hidden="true">
          {name.charAt(0).toUpperCase()}
        </span>
        <span className="account-nav__who">
          <span className="account-nav__name">{name || "My account"}</span>
          <span className="account-nav__email">{customer?.email}</span>
        </span>
      </div>
      <ul className="account-nav__list">
        {LINKS.map(([href, label, icon]) => {
          const current = href === "/my-account" ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} prefetch aria-current={current ? "page" : undefined}>
                <Icon name={icon} />
                {label}
              </Link>
            </li>
          );
        })}
        <li>
          <button type="button" className="account-nav__logout" onClick={signOut} disabled={pending}>
            <Icon name="logout" />
            {pending ? "Signing out…" : "Log out"}
          </button>
        </li>
      </ul>
    </nav>
  );
}
