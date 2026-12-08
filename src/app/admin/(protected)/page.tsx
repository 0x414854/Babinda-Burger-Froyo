import Link from "next/link";
import type { Metadata } from "next";
import { getOrderStats, listOrders } from "@/lib/store";
import { ORDER_STATUSES, STATUS_META, type OrderStatus } from "@/lib/order";
import { formatAUD } from "@/lib/money";
import { StatusBadge } from "@/components/admin/status-badge";
import { AutoRefresh } from "@/components/admin/auto-refresh";
import { StatusControls } from "@/components/admin/status-controls";
import { ArrowRight, Clock, Phone } from "@/components/icons";
import { isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Orders",
  robots: { index: false, follow: false },
};

function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat("en-AU", {
    timeZone: "Australia/Brisbane",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const query = await searchParams;
  const filter = ORDER_STATUSES.includes(query.status as OrderStatus)
    ? (query.status as OrderStatus)
    : undefined;

  const [orders, stats] = await Promise.all([listOrders(filter), getOrderStats()]);
  const pendingOrders = orders.filter((order) => order.status === "pending");

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-flame">Service desk</p>
          <h1 className="display-lg mt-2">Orders.</h1>
          <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-muted">
            Confirm new pickup orders, move them through the pass and keep an eye on
            the day. Customers get an email whenever the status changes.
          </p>
        </div>
        <AutoRefresh />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "New / pending", value: String(stats.pending), tone: "bg-mango" },
          { label: "Active orders", value: String(stats.active), tone: "bg-lime" },
          {
            label: "Today's order value",
            value: formatAUD(stats.todayOrderValueCents),
            tone: "bg-leaf text-paper",
          },
          { label: "All-time orders", value: String(stats.total), tone: "bg-paper" },
        ].map((stat) => (
          <div
            key={stat.label}
            className={`rounded-2xl border border-ink/10 p-4 md:p-5 ${stat.tone}`}
          >
            <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] opacity-60">
              {stat.label}
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold leading-none tracking-[-0.04em] md:text-4xl">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {stats.pending > 0 ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink bg-ink px-5 py-4 text-paper">
          <p className="text-sm font-bold">
            <span className="mr-2 inline-flex size-6 items-center justify-center rounded-full bg-mango text-[11px] font-extrabold text-ink">
              {stats.pending}
            </span>
            {stats.pending === 1 ? "order is" : "orders are"} waiting for confirmation.
          </p>
          <Link
            href="/admin?status=pending"
            className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-mango"
          >
            Review now <ArrowRight className="size-3.5" />
          </Link>
        </div>
      ) : null}

      <div className="mt-7 flex flex-wrap gap-2">
        <Link
          href="/admin"
          className={`rounded-full border px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[0.08em] transition ${
            !filter
              ? "border-ink bg-ink text-paper"
              : "border-line bg-paper text-ink hover:border-ink"
          }`}
        >
          All
        </Link>
        {ORDER_STATUSES.map((status) => (
          <Link
            key={status}
            href={`/admin?status=${status}`}
            className={`rounded-full border px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[0.08em] transition ${
              filter === status
                ? "border-ink bg-ink text-paper"
                : "border-line bg-paper text-ink hover:border-ink"
            }`}
          >
            {STATUS_META[status].label}
          </Link>
        ))}
      </div>

      {filter && pendingOrders.length === 0 && filter === "pending" ? (
        <div className="mt-5 rounded-xl border border-leaf/30 bg-leaf/10 px-4 py-3 text-xs font-semibold text-leaf">
          Nothing waiting. The pass is clear.
        </div>
      ) : null}

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-paper">
        {orders.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-display text-2xl font-extrabold uppercase">No orders here yet.</p>
            <p className="mt-2 text-xs text-muted">
              New online orders will appear here automatically.
            </p>
            <Link href="/menu" className="btn btn-outline mt-5">
              Open the public menu <ArrowRight />
            </Link>
          </div>
        ) : (
          <>
            <div className="hidden grid-cols-[1.1fr_1fr_1fr_0.6fr_1fr_1.1fr] gap-3 border-b border-line bg-cream/70 px-5 py-3 text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted lg:grid">
              <span>Order</span>
              <span>Customer</span>
              <span>Pickup</span>
              <span>Total</span>
              <span>Status</span>
              <span>Actions</span>
            </div>
            <ul className="divide-y divide-line">
              {orders.map((order) => {
                const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
                return (
                  <li key={order.id} className="px-5 py-4 lg:grid lg:grid-cols-[1.1fr_1fr_1fr_0.6fr_1fr_1.1fr] lg:items-start lg:gap-3">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="group block rounded-lg lg:col-span-5 lg:grid lg:grid-cols-subgrid lg:items-center lg:gap-3"
                    >
                      <div className="flex items-center justify-between gap-3 lg:block">
                        <div>
                          <p className="flex items-center gap-1 font-display text-base font-extrabold leading-none tracking-[-0.02em] group-hover:underline">
                            #{order.reference} <ArrowRight className="size-3 shrink-0" />
                          </p>
                          <p className="mt-1 text-[10px] text-muted">
                            {formatDateTime(order.createdAt)} · {itemCount} items
                          </p>
                        </div>
                        <span className="lg:hidden">
                          <StatusBadge status={order.status} />
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted lg:mt-0 lg:block">
                        <p className="font-bold text-ink">{order.customer.name}</p>
                        <p className="flex items-center gap-1">
                          <Phone className="size-3" /> {order.customer.phone}
                        </p>
                      </div>

                      <div className="mt-1 flex items-center gap-1 text-[11px] text-muted lg:mt-0">
                        <Clock className="size-3 shrink-0" />
                        <span>{order.pickup.label}</span>
                      </div>

                      <p className="mt-1 text-sm font-extrabold lg:mt-0">
                        {formatAUD(order.totalCents)}
                      </p>

                      <div className="mt-2 hidden lg:block">
                        <StatusBadge status={order.status} />
                      </div>
                    </Link>
                    <div className="mt-3 border-t border-line pt-3 lg:mt-0 lg:border-0 lg:pt-0">
                      <StatusControls orderId={order.id} current={order.status} compact />
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>

      <p className="mt-4 text-[10px] leading-relaxed text-muted">
        Showing {orders.length} order{orders.length === 1 ? "" : "s"}
        {filter ? ` with status “${STATUS_META[filter].label}”` : ""}. Data source:{" "}
        {isSupabaseConfigured() ? "Supabase" : "local JSON store"}.
      </p>
    </div>
  );
}
