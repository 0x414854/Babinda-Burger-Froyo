import { getPublicMenu } from "@/lib/menu-store";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(await getPublicMenu(), {
    headers: { "cache-control": "no-store" },
  });
}
