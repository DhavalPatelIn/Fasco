import Link from "next/link";
import { longDate, money } from "@/lib/format";
import type { OrderSummary } from "@/lib/types";

export function OrderStatus({ status, label }: { status: string; label: string }) {
  return <span className={`order-status order-status--${status}`}>{label}</span>;
}

export function OrderList({ orders }: { orders: OrderSummary[] }) {
  if (!orders.length) {
    return (
      <div className="account-empty">
        <p>You have not placed an order yet.</p>
        <Link href="/shop" className="btn">
          Browse products
        </Link>
      </div>
    );
  }
  return (
    <ul className="account-order-list">
      {orders.map((order) => (
        <li key={order.id} className="account-order">
          <Link href={`/my-account/orders/${order.id}`} className="account-order__num">
            Order #{order.number}
          </Link>
          <span className="account-order__date">{longDate(order.date)}</span>
          <OrderStatus status={order.status} label={order.status_label} />
          <span className="account-order__total">
            {money(order.total, order.currency)} for {order.item_count} {order.item_count === 1 ? "item" : "items"}
          </span>
          <Link href={`/my-account/orders/${order.id}`} className="account-link" aria-label={`View order ${order.number}`}>
            View
          </Link>
        </li>
      ))}
    </ul>
  );
}
