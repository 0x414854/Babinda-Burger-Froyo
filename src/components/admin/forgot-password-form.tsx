"use client";

import { useState } from "react";

export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch("/api/admin/forgot-password", { method: "POST" }).catch(() => null);
    if (!response?.ok) {
      const data = response ? (await response.json() as { error?: string }) : {};
      setError(data.error ?? "Could not send the reset link.");
      setPending(false);
      return;
    }
    setSent(true);
    setPending(false);
  }

  if (sent) return <p className="mt-6 rounded-lg bg-mango/20 px-3 py-3 text-sm">If the admin email is configured, the reset link has been sent.</p>;
  return (
    <form onSubmit={submit} className="mt-6">
      <p className="text-xs leading-relaxed text-muted">A one-time reset link will be sent to the restaurant admin email.</p>
      {error ? <p role="alert" className="mt-3 text-xs font-semibold text-flame">{error}</p> : null}
      <button className="btn btn-primary mt-4 w-full" disabled={pending}>{pending ? "Sending…" : "Send reset link"}</button>
    </form>
  );
}
