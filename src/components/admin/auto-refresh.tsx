"use client";

import { useEffect, useEffectEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ORDER_REFRESH_MS, ORDER_REFRESH_SECONDS } from "@/lib/order-refresh";

export function AutoRefresh() {
  const router = useRouter();
  const [enabled, setEnabled] = useState(true);
  const [refreshing, startRefresh] = useTransition();
  const refresh = useEffectEvent(() => {
    if (!refreshing) startRefresh(() => router.refresh());
  });

  useEffect(() => {
    if (!enabled) return;
    const timer = window.setInterval(() => refresh(), ORDER_REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [enabled]);

  return (
    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-muted">
      <button
        type="button"
        onClick={() => setEnabled((value) => !value)}
        className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 transition ${
          enabled ? "border-leaf/30 bg-leaf/10 text-leaf" : "border-line bg-paper"
        }`}
        aria-pressed={enabled}
      >
        <span
          className={`size-1.5 rounded-full ${enabled ? "animate-pulse-soft bg-leaf" : "bg-muted"}`}
        />
        {enabled ? "Live" : "Paused"}
      </button>
      {enabled ? <span>Every {ORDER_REFRESH_SECONDS}s</span> : null}
    </div>
  );
}
