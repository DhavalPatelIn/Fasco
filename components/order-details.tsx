import Image from "next/image";
import Link from "next/link";
import { money } from "@/lib/format";
import { lineImage } from "@/lib/line-image";
import type { Address, OrderDetail } from "@/lib/types";

export async function OrderDetails({ order }: { order: OrderDetail }) {
  const { payment_method: payment } = order;
  const images = await Promise.all(order.items.map((item) => item.image?.url || lineImage(item.slug, item.meta.map((entry) => entry.value))));
  return (
    <div className="thankyou__details">
      {(payment.instructions || payment.bank_accounts.length > 0) && (
        <div className="mb-8 rounded-[10px] border-l-4 border-ink bg-[#f5f5f5] px-5.5 py-4.5 text-[15px]">
          <div className="prose" dangerouslySetInnerHTML={{ __html: payment.instructions }} />
          {payment.bank_accounts.map((account, index) => (
            <dl key={index} className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
              {Object.entries(account)
                .filter(([, value]) => value)
                .map(([key, value]) => (
                  <div key={key}>
                    <dt className="text-[13px] text-muted">{BANK[key] ?? key}</dt>
                    <dd className="font-medium text-ink">{value}</dd>
                  </div>
                ))}
            </dl>
          ))}
        </div>
      )}
      <section>
        <h2 className="h3 mb-4">Order details</h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, index) => (
              <tr key={index}>
                <td>
                  <div className="flex items-center gap-4">
                    {images[index] && <Image src={images[index]} alt="" width={60} height={80} sizes="60px" className="h-20 w-15 flex-none object-cover" />}
                    <div>
                      {item.slug ? (
                        <Link href={`/product/${item.slug}`} className="font-display text-ink">
                          {item.name}
                        </Link>
                      ) : (
                        <span className="font-display text-ink">{item.name}</span>
                      )}{" "}
                      <span className="product-quantity">× {item.quantity}</span>
                      {item.meta.length > 0 && <p className="text-[13px] text-muted">{item.meta.map((entry) => `${entry.label}: ${entry.value}`).join(", ")}</p>}
                    </div>
                  </div>
                </td>
                <td>{money(item.subtotal, order.currency)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            {order.totals.map((total) => (
              <tr key={total.key}>
                <th scope="row">{total.label}</th>
                <td>{total.value}</td>
              </tr>
            ))}
          </tfoot>
        </table>
      </section>
      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <AddressBlock title="Billing address" address={order.billing} />
        <AddressBlock title="Shipping address" address={order.shipping.address_1 ? order.shipping : order.billing} />
      </div>
    </div>
  );
}

const BANK: Record<string, string> = {
  account_name: "Account name",
  account_number: "Account number",
  bank_name: "Bank",
  sort_code: "Sort code",
  iban: "IBAN",
  bic: "BIC / SWIFT",
};

export function AddressBlock({ title, address }: { title: string; address: Address }) {
  const lines = [
    `${address.first_name} ${address.last_name}`.trim(),
    address.company,
    address.address_1,
    address.address_2,
    [address.city, address.state, address.postcode].filter(Boolean).join(", "),
    address.country,
    address.phone,
    address.email,
  ].filter(Boolean);
  return (
    <section className="address-block">
      <h2 className="h3 mb-4">{title}</h2>
      {address.address_1 ? (
        <address>
          {lines.map((line, index) => (
            <span key={index} className="block">
              {line}
            </span>
          ))}
        </address>
      ) : (
        <p className="text-muted">No address saved.</p>
      )}
    </section>
  );
}
