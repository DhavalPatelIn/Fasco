import type { NextRequest } from "next/server";
import { getProducts } from "@/lib/data";

/** Products by ID, for the lists saved in the browser (wishlist, compare). */
export async function GET(request: NextRequest) {
  const ids = (request.nextUrl.searchParams.get("include") ?? "")
    .split(",")
    .map(Number)
    .filter((id) => Number.isSafeInteger(id) && id > 0)
    .slice(0, 48);
  if (!ids.length) return Response.json([]);
  const { products } = await getProducts({ include: ids.sort((a, b) => a - b).join(","), per_page: "48" });
  return Response.json(products);
}
