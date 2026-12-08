"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight } from "@/components/icons";
import Link from "next/link";

export function LoginForm({ showDevHint }: { showDevHint: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Unable to sign in.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Could not reach the server. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6">
      <label htmlFor="admin-password" className="label">
        Staff password
      </label>
      <input
        id="admin-password"
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        className="field"
        autoComplete="current-password"
        placeholder="Enter your password"
        required
        autoFocus
      />
      {error ? (
        <p role="alert" className="mt-3 rounded-lg bg-flame/10 px-3 py-2 text-xs font-semibold text-flame">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="btn btn-primary mt-4 w-full disabled:opacity-50"
      >
        {pending ? "Signing in…" : "Open the kitchen"} <ArrowRight />
      </button>
      {showDevHint ? (
        <p className="mt-3 rounded-lg bg-mango/20 px-3 py-2 text-[11px] leading-relaxed text-ink/70">
          Local development: the default password is{" "}
          <code className="font-bold">babinda-dev</code>. Set{" "}
          <code className="font-bold">ADMIN_PASSWORD</code> before going live.
        </p>
      ) : null}
      <Link href="/admin/forgot-password" className="mt-4 block text-center text-xs font-bold text-muted hover:text-ink">
        Forgot password?
      </Link>
    </form>
  );
}
