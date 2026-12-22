import { getStates } from "@/lib/data";

export async function GET(_: Request, { params }: RouteContext<"/api/states/[code]">) {
  return Response.json(await getStates((await params).code), {
    headers: { "Cache-Control": "public, max-age=86400" },
  });
}
