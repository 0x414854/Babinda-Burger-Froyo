"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch("/api/admin/reset-password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token, password }),
    }).catch(() => null);
    const data = response ? await response.json() : {};
    if (!response?.ok) setError(data.error ?? "Could not reset the password.");
    else router.replace("/admin/login");
    setPending(false);
  }

  return (
    <form onSubmit={submit} className="mt-6">
      <label className="label" htmlFor="new-password">New password</label>
      <input id="new-password" type="password" minLength={10} required value={password} onChange={(event) => setPassword(event.target.value)} className="field" autoComplete="new-password" />
      {error ? <p role="alert" className="mt-3 text-xs font-semibold text-flame">{error}</p> : null}
      <button className="btn btn-primary mt-4 w-full" disabled={pending}>{pending ? "Saving…" : "Set new password"}</button>
    </form>
  );
}
