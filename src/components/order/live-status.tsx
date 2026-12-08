"use client";

import { useEffect, useState } from "react";
import { STATUS_META, type OrderStatus } from "@/lib/order";
import { ORDER_REFRESH_MS, ORDER_REFRESH_SECONDS } from "@/lib/order-refresh";
import { BUSINESS } from "@/data/business";
import { Clock, Flame, Star } from "@/components/icons";

const FLOW: OrderStatus[] = ["pending", "confirmed", "preparing", "ready", "completed"];

function statusIndex(status: OrderStatus) {
  return FLOW.indexOf(status);
}

export function LiveStatus({
  orderId,
  initialStatus,
  pickupLabel,
}: {
  orderId: string;
  initialStatus: OrderStatus;
  pickupLabel: string;
}) {
  const [status, setStatus] = useState<OrderStatus>(initialStatus);

  useEffect(() => {
    const controller = new AbortController();
    let checking = false;
    async function poll() {
      if (checking) return;
      checking = true;
      try {
        const response = await fetch(`/api/orders/${orderId}/status`, {
          cache: "no-store",
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]),
        });
        if (!response.ok) return;
        const data = (await response.json()) as { status: OrderStatus };
        if (!controller.signal.aborted) setStatus(data.status);
      } catch {
        // Silently retry on the next interval.
      } finally {
        checking = false;
      }
    }
    const timer = window.setInterval(poll, ORDER_REFRESH_MS);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, [orderId]);

  const meta = STATUS_META[status];
  const index = statusIndex(status);
  const cancelled = status === "cancelled";

  return (
    <div>
      <div
        className={`relative overflow-hidden rounded-[1.75rem] border-2 p-6 md:p-8 ${
          status === "ready"
            ? "border-leaf bg-leaf text-paper"
            : status === "confirmed" || status === "preparing"
              ? "border-ink bg-mango"
              : cancelled
                ? "border-ink bg-blush"
                : "border-ink bg-paper"
        }`}
      >
        <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-paper/20 blur-2xl" />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div aria-live="polite">
            <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.18em] opacity-70">
              {status === "ready" ? (
                <Star className="size-3.5" />
              ) : status === "preparing" ? (
                <Flame className="size-3.5" />
              ) : (
                <Clock className="size-3.5" />
              )}
              Live order status
            </p>
            <h2 className="mt-2 font-display text-4xl font-extrabold uppercase leading-[0.9] tracking-[-0.05em] md:text-5xl">
              {meta.label}
            </h2>
            <p className="mt-2 max-w-[42ch] text-sm leading-relaxed opacity-75">
              {meta.description}
            </p>
          </div>
          <span className="rounded-full border border-current px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em]">
            Pickup · {pickupLabel}
          </span>
        </div>
      </div>

      {!cancelled ? (
        <div className="mt-6 grid grid-cols-5 gap-1">
          {FLOW.map((step, i) => {
            const done = i <= index;
            const current = i === index;
            return (
              <div key={step} className="relative">
                <div
                  className={`h-1.5 rounded-full ${
                    done ? "bg-leaf" : "bg-line"
                  } ${current ? "animate-pulse-soft" : ""}`}
                />
                <p
                  className={`mt-2 text-[9px] font-extrabold uppercase leading-tight tracking-[0.06em] ${
                    done ? "text-ink" : "text-muted"
                  }`}
                >
                  {STATUS_META[step].label}
                </p>
              </div>
            );
          })}
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-[0.1em] text-muted">
        <span className="flex items-center gap-1.5">
          <span className="size-1.5 animate-pulse-soft rounded-full bg-leaf" />
          Updates automatically every {ORDER_REFRESH_SECONDS} seconds
        </span>
        <span>All times AEST</span>
      </div>

      {status === "pending" ? (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-mango bg-mango/20 px-4 py-4">
          <Clock className="mt-0.5 shrink-0 text-ink" />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.08em]">
              Waiting on the kitchen
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ink/70">
              We&apos;ll email you when the kitchen accepts the order and your pickup
              time. If you need help, call us on{" "}
              <a className="underline" href={BUSINESS.phone.href}>{BUSINESS.phone.display}</a>.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
