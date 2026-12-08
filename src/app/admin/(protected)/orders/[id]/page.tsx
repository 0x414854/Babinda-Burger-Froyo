import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrder } from "@/lib/store";
import { formatAUD } from "@/lib/money";
import { STATUS_META } from "@/lib/order";
import { AutoRefresh } from "@/components/admin/auto-refresh";
import { StatusBadge } from "@/components/admin/status-badge";
import { PrintButton, StatusControls } from "@/components/admin/status-controls";
import { ArrowRight, ChevronLeft, Clock, Mail, MapPin, Phone } from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order detail",
  robots: { index: false, follow: false },
};

function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat("en-AU", {
    timeZone: "Australia/Brisbane",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

export default async function AdminOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) notFound();

  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted transition hover:text-ink"
        >
          <ChevronLeft className="size-4" /> Back to orders
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <AutoRefresh />
          <PrintButton />
          <Link
            href={`/order/${order.id}`}
            target="_blank"
            className="rounded-full border border-line bg-paper px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.1em] text-ink transition hover:border-ink"
          >
            Customer view
          </Link>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={order.status} />
            <span className="rounded-full bg-paper px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.08em] text-muted">
              {order.orderType}
            </span>
            <span className="text-[10px] text-muted">Placed {formatDateTime(order.createdAt)}</span>
          </div>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase leading-none tracking-[-0.05em] md:text-5xl">
            #{order.reference}
          </h1>
          <p className="mt-2 text-sm text-muted">{STATUS_META[order.status].description}</p>
        </div>
        <div className="rounded-2xl border border-ink bg-ink px-5 py-4 text-paper">
          <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-paper/50">
            Pickup
          </p>
          <p className="mt-1 font-display text-xl font-extrabold leading-tight">
            {order.pickup.label}
          </p>
          <p className="mt-1 text-[10px] text-paper/50">{itemCount} items · pay in store</p>
        </div>
      </div>

      <div className="mt-7 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-5">
          <section className="overflow-hidden rounded-2xl border border-line bg-paper">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-display text-lg font-extrabold uppercase tracking-[-0.03em]">
                Items
              </h2>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-muted">
                {itemCount} total
              </span>
            </div>
            <ul className="divide-y divide-line px-5">
              {order.items.map((item, index) => (
                <li key={`${item.productId}-${index}`} className="flex gap-3 py-4">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-mango text-xs font-extrabold">
                    {item.quantity}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-extrabold leading-snug">{item.name}</p>
                      <p className="shrink-0 text-sm font-extrabold">
                        {formatAUD(item.lineTotalCents)}
                      </p>
                    </div>
                    {item.selections.map((group) => (
                      <p key={group.groupId} className="mt-1 text-[11px] leading-snug text-muted">
                        <span className="font-bold text-ink/60">{group.groupName}:</span>{" "}
                        {group.options
                          .map((option) =>
                            option.priceCents > 0
                              ? `${option.name} (+${formatAUD(option.priceCents)})`
                              : option.name,
                          )
                          .join(", ")}
                      </p>
                    ))}
                    {item.note ? (
                      <p className="mt-1 rounded-lg bg-mango/20 px-2 py-1 text-[11px] font-semibold italic text-ink/80">
                        “{item.note}”
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-line bg-cream/60 px-5 py-4">
              <div className="flex justify-between text-xs text-muted">
                <span>Subtotal</span>
                <span>{formatAUD(order.subtotalCents)}</span>
              </div>
              <div className="mt-1 flex justify-between text-xs text-muted">
                <span>Fees</span>
                <span>{formatAUD(order.totalCents - order.subtotalCents)}</span>
              </div>
              <div className="mt-3 flex justify-between border-t border-line pt-3">
                <span className="text-sm font-extrabold uppercase tracking-wide">
                  Total to collect
                </span>
                <span className="font-display text-xl font-extrabold">
                  {formatAUD(order.totalCents)}
                </span>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-paper p-5">
            <h2 className="font-display text-lg font-extrabold uppercase tracking-[-0.03em]">
              Customer
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-muted">
                  Name
                </p>
                <p className="mt-1 text-sm font-extrabold">{order.customer.name}</p>
              </div>
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-muted">
                  Contact
                </p>
                <a
                  href={`tel:${order.customer.phone}`}
                  className="mt-1 flex items-center gap-1.5 text-sm font-bold text-ink underline-offset-4 hover:underline"
                >
                  <Phone className="size-3.5 text-flame" /> {order.customer.phone}
                </a>
                <a
                  href={`mailto:${order.customer.email}`}
                  className="mt-1 flex items-center gap-1.5 break-all text-xs text-muted underline-offset-4 hover:underline"
                >
                  <Mail className="size-3.5 text-flame" /> {order.customer.email}
                </a>
              </div>
            </div>

            {order.customer.notes ? (
              <div className="mt-4 rounded-xl border-l-4 border-flame bg-flame/5 px-4 py-3">
                <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-flame">
                  Customer note
                </p>
                <p className="mt-1 text-sm leading-relaxed">{order.customer.notes}</p>
              </div>
            ) : null}

            <div className="mt-4 flex flex-wrap gap-2">
              <a href={order.customer.email ? `mailto:${order.customer.email}` : "#"} className="btn btn-ghost !px-3.5 !py-2.5 !text-[10px]">
                <Mail className="size-3.5" /> Email
              </a>
              <a href={`tel:${order.customer.phone}`} className="btn btn-ghost !px-3.5 !py-2.5 !text-[10px]">
                <Phone className="size-3.5" /> Call
              </a>
              <a
                href={BUSINESS_MAPS}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost !px-3.5 !py-2.5 !text-[10px]"
              >
                <MapPin className="size-3.5" /> Map
              </a>
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <StatusControls orderId={order.id} current={order.status} />

          <section className="rounded-2xl border border-line bg-paper p-5">
            <h2 className="font-display text-lg font-extrabold uppercase tracking-[-0.03em]">
              Pickup ticket
            </h2>
            <div className="mt-3 space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-flame" />
                <div>
                  <p className="font-extrabold">{order.pickup.label}</p>
                  <p className="text-[11px] text-muted">
                    {order.pickup.date} at {order.pickup.time} AEST
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-flame" />
                <div>
                  <p className="font-extrabold">Counter pickup</p>
                  <p className="text-[11px] text-muted">103 Munro Street, Babinda</p>
                </div>
              </div>
            </div>
            <Link
              href={`/order/${order.id}`}
              target="_blank"
              className="mt-4 flex items-center justify-between rounded-xl border border-line px-3.5 py-2.5 text-[10px] font-extrabold uppercase tracking-[0.1em] transition hover:border-ink"
            >
              Customer status page <ArrowRight className="size-3.5" />
            </Link>
          </section>

          <section className="rounded-2xl border border-line bg-paper p-5">
            <h2 className="font-display text-lg font-extrabold uppercase tracking-[-0.03em]">
              Activity
            </h2>
            <ol className="mt-3 space-y-3">
              {[...order.statusHistory].reverse().map((event, index) => (
                <li key={`${event.status}-${event.at}-${index}`} className="flex gap-2.5">
                  <span
                    className={`mt-1.5 size-2 shrink-0 rounded-full ${
                      index === 0 ? "bg-flame" : "bg-line"
                    }`}
                  />
                  <div>
                    <p className="text-xs font-extrabold">
                      {STATUS_META[event.status].label}
                    </p>
                    <p className="text-[10px] text-muted">{formatDateTime(event.at)}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-4 border-t border-line pt-3 text-[10px] text-muted">
              Order ID {order.id}
            </p>
          </section>

          <Link href="/admin" className="btn btn-outline w-full !py-3 !text-[10px]">
            Back to all orders
          </Link>
        </aside>
      </div>
    </div>
  );
}

const BUSINESS_MAPS =
  "https://www.google.com/maps/search/?api=1&query=103+Munro+St+Babinda+QLD+4861";
