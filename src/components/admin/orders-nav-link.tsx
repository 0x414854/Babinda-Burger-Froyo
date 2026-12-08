"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ORDER_REFRESH_MS } from "@/lib/order-refresh";

function PendingOrdersBadge() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let loading = false;

    async function refresh() {
      if (loading) return;
      loading = true;
      try {
        const response = await fetch("/api/admin/orders/pending-count", {
          cache: "no-store",
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]),
        });
        if (!response.ok) return;
        const data = (await response.json()) as { count: number };
        if (!controller.signal.aborted) setCount(data.count);
      } catch {
        // Keep the last known count until the next check.
      } finally {
        loading = false;
      }
    }

    void refresh();
    const timer = window.setInterval(refresh, ORDER_REFRESH_MS);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, []);

  return (
    <span aria-live="polite">
      {count > 0 ? (
        <span className="absolute -top-2 right-0 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full border border-ink bg-flame px-1 text-[10px] leading-none text-paper">
          {count}<span className="sr-only"> pending {count === 1 ? "order" : "orders"}</span>
        </span>
      ) : null}
    </span>
  );
}

export function OrdersNavLink() {
  const pathname = usePathname();
  const editingMenu = pathname === "/admin/menu" || pathname.startsWith("/admin/menu/");

  return (
    <Link href="/admin" className="relative rounded-full px-1.5 py-2 text-[9px] font-bold uppercase tracking-[0.08em] text-paper/70 transition hover:text-paper sm:px-3 sm:text-[10px] sm:tracking-[0.12em]">
      Orders
      {editingMenu ? <PendingOrdersBadge /> : null}
    </Link>
  );
}
