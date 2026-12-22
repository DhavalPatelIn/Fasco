import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/icons";
import { OrderDetails } from "@/components/order-details";
import { OrderStatus } from "@/components/order-list";
import { PageHeading } from "@/components/page-heading";
import { longDate, money } from "@/lib/format";
import type { OrderDetail } from "@/lib/types";
import { wp } from "@/lib/wp";

export const metadata: Metadata = { title: "Order received", robots: { index: false }, referrer: "no-referrer" };

export default function OrderReceivedPage(props: PageProps<"/checkout/order-received/[id]">) {
  return (
    <>
      <PageHeading title="Order received" />
      <div className="wrap mt-10">
        <div className="thankyou">
          <Suspense fallback={<div className="skeleton h-120" aria-label="Loading your order" />}>
            <Order {...props} />
          </Suspense>
        </div>
      </div>
    </>
  );
}

async function Order({ params, searchParams }: PageProps<"/checkout/order-received/[id]">) {
  const [{ id }, { key }] = await Promise.all([params, searchParams]);
  const result = /^\d+$/.test(id) && typeof key === "string" ? await wp<OrderDetail>(`customer/order-received/${id}?order_key=${encodeURIComponent(key)}`) : null;
  const order = result?.data;

  if (!order) {
    return (
      <div className="thankyou__hero">
        <h2 className="thankyou__title mt-0!">We could not find this order</h2>
        <p className="thankyou__text">Use the link in your confirmation email, or sign in to see your orders.</p>
        <div className="thankyou__actions">
          <Link href="/my-account/orders" className="btn">
            My orders
          </Link>
        </div>
      </div>
    );
  }
  return (
    <>
      <div className="thankyou__hero">
        <span className="thankyou__icon">
          <Icon name="check" size={32} strokeWidth={2} />
        </span>
        <h2 className="thankyou__title">Thank you, {order.billing.first_name}!</h2>
        <p className="thankyou__text">Your order has been received. We are sending a confirmation to {order.billing.email}.</p>
      </div>
      <ul className="thankyou__overview">
        {(
          [
            ["Order number", `#${order.number}`],
            ["Date", longDate(order.date)],
            ["Total", money(order.total, order.currency)],
            ["Payment", order.payment_method.title],
          ] as const
        ).map(([label, value]) => (
          <li key={label}>
            <span className="thankyou__label">{label}</span>
            <strong>{value}</strong>
          </li>
        ))}
        <li>
          <span className="thankyou__label">Status</span>
          <span>
            <OrderStatus status={order.status} label={order.status_label} />
          </span>
        </li>
      </ul>
      <OrderDetails order={order} />
      <div className="thankyou__actions">
        <Link href="/shop" className="btn">
          Continue shopping
        </Link>
        <Link href="/my-account/orders" className="btn btn--outline">
          View my orders
        </Link>
      </div>
    </>
  );
}
