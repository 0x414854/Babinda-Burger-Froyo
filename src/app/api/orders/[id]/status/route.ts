import { NextResponse } from "next/server";
import { getOrder } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  return NextResponse.json(
    {
      id: order.id,
      reference: order.reference,
      status: order.status,
      updatedAt: order.updatedAt,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
