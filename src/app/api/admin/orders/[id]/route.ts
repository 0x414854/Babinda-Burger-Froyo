import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/auth";
import { ORDER_STATUSES } from "@/lib/order";
import { getOrder, updateOrderStatus } from "@/lib/store";
import { sendStatusUpdate } from "@/lib/email";

export const dynamic = "force-dynamic";

const schema = z.object({
  status: z.enum(ORDER_STATUSES),
  expectedStatus: z.enum(ORDER_STATUSES).optional(),
});

function statusConflict() {
  return NextResponse.json(
    { error: "This order has been updated. Check its current status and try again." },
    { status: 409 },
  );
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
  }

  const { id } = await params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const { status, expectedStatus } = parsed.data;
  try {
    const existing = await getOrder(id);
    if (!existing) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (existing.status === status) return NextResponse.json({ order: existing });
    if (expectedStatus && existing.status !== expectedStatus) return statusConflict();

    const order = await updateOrderStatus(existing, status);
    if (!order) return statusConflict();

    await sendStatusUpdate(order, status).catch((error) => {
      console.error("[orders:status-email]", error);
    });
    return NextResponse.json({ order });
  } catch (error) {
    console.error("[orders:update]", error);
    return NextResponse.json({ error: "Could not save the order status." }, { status: 500 });
  }
}
