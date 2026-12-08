"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  ORDER_STATUSES,
  STATUS_META,
  type OrderStatus,
} from "@/lib/order";
import { ArrowRight, Check, X } from "@/components/icons";

const NEXT: Partial<Record<OrderStatus, { status: OrderStatus; label: string }>> = {
  pending: { status: "confirmed", label: "Confirm order" },
  confirmed: { status: "preparing", label: "Start cooking" },
  preparing: { status: "ready", label: "Mark ready" },
  ready: { status: "completed", label: "Complete pickup" },
};

export function StatusControls({
  orderId,
  current,
  compact = false,
}: {
  orderId: string;
  current: OrderStatus;
  compact?: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState<OrderStatus | null>(null);
  const [error, setError] = useState("");
  const [refreshing, startRefresh] = useTransition();
  const busy = pending !== null || refreshing;

  async function setStatus(status: OrderStatus) {
    setError("");
    setPending(status);
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status, expectedStatus: current }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not update the order.");
        if (response.status === 409) startRefresh(() => router.refresh());
        return;
      }
      startRefresh(() => router.refresh());
    } catch {
      setError("Network error. Try again.");
    } finally {
      setPending(null);
    }
  }

  const next = NEXT[current];

  return (
    <div className={compact ? "min-w-0" : "rounded-2xl border border-line bg-paper p-5"}>
      {!compact ? (
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-extrabold uppercase leading-none tracking-[-0.03em]">
            Update status
          </h2>
          <span className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">
            Emails customer
          </span>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="mt-3 rounded-lg bg-flame/10 px-3 py-2 text-xs font-semibold text-flame">
          {error}
        </p>
      ) : null}

      <div className={compact ? "flex flex-col gap-2" : "mt-4 flex flex-col gap-2"}>
        {next ? (
          <button
            type="button"
            onClick={() => setStatus(next.status)}
            disabled={busy}
            className={compact
              ? "rounded-full bg-ink px-3 py-2 text-xs font-extrabold text-paper transition hover:bg-flame disabled:opacity-50"
              : "btn btn-primary w-full disabled:opacity-50"}
          >
            {pending === next.status ? "Updating…" : next.label}
            {!compact ? <ArrowRight /> : null}
          </button>
        ) : null}

        {!compact && current !== "cancelled" && current !== "completed" ? (
          <button
            type="button"
            onClick={() => setStatus("cancelled")}
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-flame/40 px-4 py-2.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-flame transition hover:bg-flame hover:text-paper disabled:opacity-50"
          >
            {pending === "cancelled" ? "Cancelling…" : "Cancel order"} <X className="size-3.5" />
          </button>
        ) : null}

        <details className="group mt-1">
          <summary className={`cursor-pointer text-center text-[10px] font-bold uppercase tracking-[0.08em] text-muted transition hover:text-ink ${compact ? "rounded-full border border-line px-3 py-2 hover:border-ink" : ""}`}>
            {compact ? "Change status" : "More actions"}
          </summary>
          <div className={`mt-2 grid gap-2 ${compact ? "grid-cols-2 lg:grid-cols-1" : "grid-cols-2"}`}>
            {ORDER_STATUSES.filter((status) => status !== current).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatus(status)}
                disabled={busy}
                className={`rounded-lg border px-2 py-2 text-[9px] font-extrabold uppercase tracking-[0.06em] transition hover:border-ink disabled:opacity-50 ${
                  status === "cancelled"
                    ? "border-flame/30 text-flame"
                    : "border-line text-ink"
                }`}
              >
                {pending === status ? "…" : STATUS_META[status].label}
              </button>
            ))}
          </div>
        </details>
      </div>

      {!compact ? (
        <div className="mt-4 flex items-start gap-2 rounded-lg bg-cream px-3 py-2.5 text-[10px] leading-relaxed text-muted">
          <Check className="mt-0.5 shrink-0 size-3.5 text-leaf" />
          Confirming sends the customer an email. Call the customer if you need to move
          their pickup time.
        </div>
      ) : null}
    </div>
  );
}

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-full border border-line bg-paper px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.1em] text-ink transition hover:border-ink"
    >
      Print ticket
    </button>
  );
}
