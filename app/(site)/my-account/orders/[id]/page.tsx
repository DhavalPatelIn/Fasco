import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderDetails } from "@/components/order-details";
import { OrderStatus } from "@/components/order-list";
import { longDate } from "@/lib/format";
import { customerApi } from "@/lib/session";
import type { OrderDetail } from "@/lib/types";

export const metadata: Metadata = { title: "Order" };

export default function OrderPage({ params }: PageProps<"/my-account/orders/[id]">) {
  return (
    <Suspense fallback={<div className="skeleton h-120" />}>
      <Order params={params} />
    </Suspense>
  );
}

async function Order({ params }: Pick<PageProps<"/my-account/orders/[id]">, "params">) {
  const { id } = await params;
  const { data: order } = await customerApi<OrderDetail>(`orders/${Number(id) || 0}`);
  if (!order) return <p>We could not find this order in your account.</p>;
  return (
    <>
      <h2 className="account-heading">Order #{order.number}</h2>
      <p className="account-lead">
        Placed on {longDate(order.date)} <OrderStatus status={order.status} label={order.status_label} />
      </p>
      <OrderDetails order={order} />
    </>
  );
}
