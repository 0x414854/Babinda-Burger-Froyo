"use client";

import { useState } from "react";

export function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    const response = await fetch("/api/admin/change-password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    }).catch(() => null);
    const data = response ? await response.json() : {};
    if (!response?.ok) setError(data.error ?? "Could not change the password.");
    else {
      setCurrentPassword("");
      setNewPassword("");
      setMessage("Password changed.");
    }
  }

  return (
    <form onSubmit={submit} className="mt-5 max-w-xl rounded-2xl border border-line bg-paper p-5 sm:p-7">
      <label className="label" htmlFor="current-password">Current password</label>
      <input id="current-password" type="password" required className="field" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} autoComplete="current-password" />
      <label className="label mt-4" htmlFor="new-password">New password</label>
      <input id="new-password" type="password" minLength={10} required className="field" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} autoComplete="new-password" />
      {error ? <p role="alert" className="mt-3 text-xs font-semibold text-flame">{error}</p> : null}
      {message ? <p role="status" className="mt-3 text-xs font-semibold text-leaf">{message}</p> : null}
      <button className="btn btn-primary mt-5">Change password</button>
    </form>
  );
}
