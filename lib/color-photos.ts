import "server-only";
import { getProduct } from "./data";
import type { Product, WpImage } from "./types";

/** The first photo of each color. The product list does not hold them, so ask per product with several colors. */
export async function colorPhotos(products: Product[]): Promise<Record<number, Record<string, WpImage>>> {
  const several = products.filter((product) => product.product_type === "variable" && product.attributes.some((attribute) => attribute.variation && attribute.options.filter((option) => option.acf?.swatch_color).length > 1));
  const entries = await Promise.all(
    several.map(async (product) => {
      const detail = await getProduct(product.slug).catch(() => null);
      const photos = (detail?.acf?.color_galleries || []).flatMap((set) => (set.color && set.images && set.images[0] ? [[set.color.slug, set.images[0]] as const] : []));
      return [product.id, Object.fromEntries(photos)] as const;
    }),
  );
  return Object.fromEntries(entries);
}
