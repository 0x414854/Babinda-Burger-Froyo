"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash } from "@/components/icons";

export function DeleteMenuButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function remove() {
    if (!window.confirm(`Delete “${name}” from the menu?`)) return;
    setPending(true);
    const response = await fetch(`/api/admin/menu/${id}`, { method: "DELETE" });
    if (response.ok) router.refresh();
    else setPending(false);
  }

  return (
    <button type="button" onClick={() => void remove()} disabled={pending} aria-label={`Delete ${name}`} className="rounded-full p-2 text-muted transition hover:bg-flame/10 hover:text-flame disabled:opacity-40">
      <Trash className="size-4" />
    </button>
  );
}
