import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrder } from "@/lib/store";
import { formatAUD } from "@/lib/money";
import { BUSINESS } from "@/data/business";
import { LiveStatus } from "@/components/order/live-status";
import { ArrowRight, Check, MapPin, Phone } from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your order",
  robots: { index: false, follow: false },
};

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ new?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const order = await getOrder(id);
  if (!order) notFound();

  const isNew = query.new === "1";

  return (
    <div className="bg-cream">
      <div className="border-b border-line bg-paper">
        <div className="container-x py-8 md:py-10">
          <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
            <Link href="/" className="transition hover:text-ink">
              Home
            </Link>
            <span>/</span>
            <span className="text-ink">Order #{order.reference}</span>
          </nav>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-flame">
                {isNew ? "Order received" : "Order details"}
              </p>
              <h1 className="display-lg mt-2">
                Thanks,{" "}
                <span className="serif normal-case text-leaf">
                  {order.customer.name.split(" ")[0]}.
                </span>
              </h1>
              <p className="mt-2 max-w-[50ch] text-sm leading-relaxed text-muted">
                {isNew
                  ? "Your order is with the kitchen. We'll email you as soon as it's confirmed — keep this page handy for live updates."
                  : "This page updates automatically as the kitchen moves your order along."}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-cream px-4 py-3">
              <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-muted">
                Order reference
              </p>
              <p className="mt-0.5 font-display text-xl font-extrabold tracking-[-0.02em]">
                #{order.reference}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container-x py-8 md:py-12">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-8">
          <div className="space-y-6">
            <LiveStatus
              key={order.id}
              orderId={order.id}
              initialStatus={order.status}
              pickupLabel={order.pickup.label}
            />

            <section className="rounded-2xl border border-line bg-paper p-5 md:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                <h2 className="font-display text-xl font-extrabold uppercase tracking-[-0.03em]">
                  Pickup details
                </h2>
                <span className="tag border-leaf/30 bg-leaf/10 text-leaf">
                  {order.orderType}
                </span>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-muted">
                    Collect at
                  </p>
                  <p className="mt-1 text-sm font-extrabold">Babinda Burgers &amp; Froyo</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">
                    {BUSINESS.address.display}
                  </p>
                </div>
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-muted">
                    Pickup time
                  </p>
                  <p className="mt-1 text-sm font-extrabold">{order.pickup.label}</p>
                  <p className="mt-0.5 text-xs text-muted">Please arrive close to this time.</p>
                </div>
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-muted">
                    Under the name
                  </p>
                  <p className="mt-1 text-sm font-extrabold">{order.customer.name}</p>
                  <p className="mt-0.5 text-xs text-muted">{order.customer.phone}</p>
                </div>
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-muted">
                    Payment
                  </p>
                  <p className="mt-1 text-sm font-extrabold">Pay at the counter</p>
                  <p className="mt-0.5 text-xs text-muted">No payment taken online.</p>
                </div>
              </div>
              {order.customer.notes ? (
                <div className="mt-4 rounded-xl bg-cream px-4 py-3">
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-muted">
                    Your note
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ink/80">
                    {order.customer.notes}
                  </p>
                </div>
              ) : null}
              <div className="mt-5 flex flex-wrap gap-2">
                <a
                  href={BUSINESS.maps.directions}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline !px-4 !py-2.5 !text-[10px]"
                >
                  <MapPin className="size-3.5" /> Directions
                </a>
                <a
                  href={BUSINESS.phone.href}
                  className="btn btn-ghost !px-4 !py-2.5 !text-[10px]"
                >
                  <Phone className="size-3.5" /> Call the shop
                </a>
              </div>
            </section>
          </div>

          <aside className="space-y-4">
            <section className="overflow-hidden rounded-2xl border border-line bg-paper">
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <h2 className="font-display text-xl font-extrabold uppercase tracking-[-0.03em]">
                  Order summary
                </h2>
                <span className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-muted">
                  {order.items.reduce((sum, item) => sum + item.quantity, 0)} items
                </span>
              </div>
              <ul className="divide-y divide-line px-5">
                {order.items.map((item, index) => (
                  <li key={`${item.productId}-${index}`} className="flex gap-3 py-4">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-mango text-[11px] font-extrabold">
                      {item.quantity}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-extrabold leading-snug">{item.name}</p>
                        <p className="shrink-0 text-xs font-extrabold">
                          {formatAUD(item.lineTotalCents)}
                        </p>
                      </div>
                      {item.selections.map((group) => (
                        <p key={group.groupId} className="mt-0.5 text-[10px] leading-snug text-muted">
                          {group.options.map((option) => option.name).join(" · ")}
                        </p>
                      ))}
                      {item.note ? (
                        <p className="mt-0.5 text-[10px] italic text-muted">“{item.note}”</p>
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
                  <span>Booking fee</span>
                  <span>{formatAUD(0)}</span>
                </div>
                <div className="mt-3 flex justify-between border-t border-line pt-3">
                  <span className="text-sm font-extrabold uppercase tracking-wide">
                    Total to pay
                  </span>
                  <span className="font-display text-xl font-extrabold">
                    {formatAUD(order.totalCents)}
                  </span>
                </div>
                <p className="mt-1 text-[10px] text-muted">
                  Prices include GST. Public holiday surcharge may apply.
                </p>
              </div>
            </section>

            <div className="rounded-2xl border border-line bg-lime/30 p-5">
              <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.14em]">
                <Check className="size-3.5 text-leaf" /> Keep this link
              </p>
              <p className="mt-2 text-[11px] leading-relaxed text-ink/70">
                Bookmark this page to follow your order. We&apos;ll also email every
                update to {order.customer.email}.
              </p>
            </div>

            <Link href="/menu" className="btn btn-primary w-full">
              Order something else <ArrowRight />
            </Link>

            <p className="text-center text-[10px] text-muted">
              Something wrong? Call{" "}
              <a href={BUSINESS.phone.href} className="font-bold text-ink">
                {BUSINESS.phone.display}
              </a>
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
