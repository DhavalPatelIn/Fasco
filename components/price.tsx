import { money } from "@/lib/format";
import type { Price as PriceData } from "@/lib/types";

/** The price of a product, a range such as $59.00 – $69.00, or a sale price with the regular one struck through. */
export function Price({ price, className }: { price: PriceData; className?: string }) {
  const range = price.max > price.current;
  const sale = price.on_sale && !range && price.regular > price.current;
  return (
    <span className={className}>
      {sale ? (
        <>
          <del>
            <span className="sr-only">Regular price </span>
            {money(price.regular, price.currency)}
          </del>{" "}
          <ins>
            <span className="sr-only">Sale price </span>
            {money(price.current, price.currency)}
          </ins>
        </>
      ) : (
        <span>
          {money(price.current, price.currency)}
          {range && ` – ${money(price.max, price.currency)}`}
        </span>
      )}
    </span>
  );
}
