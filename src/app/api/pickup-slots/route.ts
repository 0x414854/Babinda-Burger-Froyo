import { NextResponse } from "next/server";
import { getPickupDays } from "@/lib/pickup";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    { days: getPickupDays() },
    { headers: { "cache-control": "no-store" } },
  );
}
