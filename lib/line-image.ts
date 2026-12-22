import "server-only";
import { getProduct } from "./data";

/** WooCommerce sends no photo for a variation without its own. Use the photo of its color, or the product's. */
export async function lineImage(slug: string, values: string[]): Promise<string> {
  const product = slug ? await getProduct(slug).catch(() => null) : null;
  const set = (product?.acf?.color_galleries || []).find((item) => item.color && values.includes(item.color.name));
  return (set?.images || [])[0]?.url ?? product?.image?.url ?? "";
}
