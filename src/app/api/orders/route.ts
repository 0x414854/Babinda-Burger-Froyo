import { NextResponse } from "next/server";
import {
  createOrderSchema,
  MenuChangedError,
  priceOrder,
  makeOrderReference,
  type Order,
} from "@/lib/order";
import { getPublicMenu } from "@/lib/menu-store";
import { isPickupSlotAvailable, pickupIso, pickupLabel } from "@/lib/pickup";
import { createOrder } from "@/lib/store";
import { sendOrderReceived } from "@/lib/email";
import { BUSINESS } from "@/data/business";

export const dynamic = "force-dynamic";

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

function rateLimited(key: string) {
  const now = Date.now();
  const existing = buckets.get(key);
  if (!existing || existing.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return false;
  }
  existing.count += 1;
  return existing.count > 8;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "local";

  if (rateLimited(ip)) {
    return NextResponse.json(
      {
        error:
          "Too many order attempts. Please wait a few minutes or call the shop.",
      },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (
    body &&
    typeof body === "object" &&
    "website" in body &&
    typeof (body as { website: unknown }).website === "string" &&
    (body as { website: string }).website.trim().length > 0
  ) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check your details and try again.",
        issues: parsed.error.issues.map((issue) => issue.message),
      },
      { status: 400 },
    );
  }

  const input = parsed.data;

  if (!isPickupSlotAvailable(input.pickupDate, input.pickupTime)) {
    return NextResponse.json(
      {
        error:
          "That pickup time is no longer available. Please choose another slot.",
      },
      { status: 409 },
    );
  }

  try {
    const menu = await getPublicMenu();
    const { lines, subtotalCents } = priceOrder(
      input.items,
      new Map(menu.map((product) => [product.id, product])),
    );
    if (
      input.expectedSubtotalCents !== undefined &&
      input.expectedSubtotalCents !== subtotalCents
    ) {
      throw new MenuChangedError(
        "The menu price has changed. Review the updated total before ordering.",
      );
    }
    const now = new Date().toISOString();
    const order: Order = {
      id: crypto.randomUUID(),
      reference: makeOrderReference(),
      createdAt: now,
      updatedAt: now,
      status: "pending",
      customer: {
        name: input.customer.name,
        phone: input.customer.phone,
        email: input.customer.email,
        ...(input.customer.notes ? { notes: input.customer.notes } : {}),
      },
      pickup: {
        date: input.pickupDate,
        time: input.pickupTime,
        iso: pickupIso(input.pickupDate, input.pickupTime),
        label: pickupLabel(input.pickupDate, input.pickupTime),
      },
      items: lines,
      subtotalCents,
      totalCents: subtotalCents + BUSINESS.ordering.feesCents,
      currency: "AUD",
      orderType: "PICKUP",
      statusHistory: [{ status: "pending", at: now }],
    };

    await createOrder(order);
    await sendOrderReceived(order).catch((error) => {
      console.error("[orders:receipt-email]", error);
    });

    return NextResponse.json(
      { id: order.id, reference: order.reference },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof MenuChangedError) {
      return NextResponse.json(
        { code: "menu_changed", error: error.message },
        { status: 409 },
      );
    }
    const message =
      error instanceof Error ? error.message : "Something went wrong.";
    const isValidation =
      error instanceof Error && error.name === "OrderValidationError";
    console.error("[orders:create]", error);
    return NextResponse.json(
      {
        error: isValidation
          ? message
          : "We couldn't place your order. Please try again or call the shop.",
      },
      { status: isValidation ? 400 : 500 },
    );
  }
}
