import { isAdminAuthenticated } from "@/lib/auth";
import { countPendingOrders } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Unauthorised." }, { status: 401 });
  }

  try {
    const count = await countPendingOrders();
    return Response.json({ count }, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    console.error("[orders:pending-count]", error);
    return Response.json({ error: "Could not count pending orders." }, { status: 500 });
  }
}
