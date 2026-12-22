import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { OrderList } from "@/components/order-list";
import { customerApi } from "@/lib/session";
import type { OrderSummary, Pagination } from "@/lib/types";

export const metadata: Metadata = { title: "Orders" };

export default function OrdersPage({ searchParams }: PageProps<"/my-account/orders">) {
  return (
    <>
      <h2 className="account-heading">Orders</h2>
      <Suspense fallback={<div className="skeleton h-80" />}>
        <Orders searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Orders({ searchParams }: Pick<PageProps<"/my-account/orders">, "searchParams">) {
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const { data, error } = await customerApi<{ items: OrderSummary[]; pagination: Pagination }>(`orders?page=${page}`);
  if (!data) return <p role="alert">{error}</p>;
  return (
    <>
      <OrderList orders={data.items} />
      <div className="mt-6 flex justify-between">
        {page > 1 ? (
          <Link href={`/my-account/orders?page=${page - 1}`} className="account-link">
            Newer orders
          </Link>
        ) : (
          <span />
        )}
        {page < data.pagination.total_pages && (
          <Link href={`/my-account/orders?page=${page + 1}`} className="account-link">
            Older orders
          </Link>
        )}
      </div>
    </>
  );
}
