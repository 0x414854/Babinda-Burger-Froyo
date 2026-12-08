"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.replace("/admin/login");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={logout}
      disabled={pending}
      className="rounded-full border border-paper/25 px-2 py-2 text-[9px] font-bold uppercase tracking-[0.08em] text-paper/70 transition hover:border-paper hover:text-paper disabled:opacity-50 sm:px-3.5 sm:text-[10px] sm:tracking-[0.12em]"
    >
      {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}
