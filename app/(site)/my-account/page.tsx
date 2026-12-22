import Link from "next/link";
import { Suspense } from "react";
import { Icon, type IconName } from "@/components/icons";
import { OrderList } from "@/components/order-list";
import { customerApi, getCustomer } from "@/lib/session";
import type { OrderSummary } from "@/lib/types";

const CARDS: { href: string; icon: IconName; title: string; text: string }[] = [
  { href: "/my-account/orders", icon: "bag", title: "Orders", text: "Track and view your recent orders." },
  { href: "/my-account/addresses", icon: "pin", title: "Addresses", text: "Manage your shipping and billing addresses." },
  { href: "/my-account/details", icon: "user", title: "Account details", text: "Edit your name, email and password." },
];

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="skeleton h-80" />}>
      <Overview />
    </Suspense>
  );
}

async function Overview() {
  const [customer, orders] = await Promise.all([getCustomer(), customerApi<{ items: OrderSummary[] }>("orders")]);
  return (
    <>
      <div className="account-welcome">
        <h2 className="account-heading">Hello, {customer.first_name || customer.display_name}</h2>
        <p className="account-lead">From here you can view your orders, manage your addresses and edit your account details.</p>
      </div>
      <ul className="account-cards">
        {CARDS.map((card) => (
          <li key={card.href}>
            <Link href={card.href} prefetch className="account-card">
              <span className="account-card__icon">
                <Icon name={card.icon} />
              </span>
              <span className="account-card__title">{card.title}</span>
              <span className="account-card__text">{card.text}</span>
              <Icon name="arrow" size={16} className="account-card__go" />
            </Link>
          </li>
        ))}
      </ul>
      <section className="account-recent">
        <div className="account-section-head">
          <h2 className="account-subheading">Recent orders</h2>
          {Boolean(orders.data?.items.length) && (
            <Link href="/my-account/orders" className="account-link">
              View all
            </Link>
          )}
        </div>
        <OrderList orders={orders.data?.items.slice(0, 3) ?? []} />
      </section>
    </>
  );
}
