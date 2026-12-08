import { readMenuImage } from "@/lib/menu-images";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  const image = await readMenuImage(name);
  if (!image) return new Response("Not found", { status: 404 });

  return new Response(image, {
    headers: {
      "cache-control": "public, max-age=31536000, immutable",
      "content-type": "image/webp",
    },
  });
}
