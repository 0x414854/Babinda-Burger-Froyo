import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/admin/reset-password-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Reset password", robots: { index: false, follow: false } };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return <div className="flex min-h-dvh items-center justify-center bg-ink p-6"><div className="w-full max-w-md rounded-2xl bg-paper p-8 text-ink"><p className="eyebrow text-flame">Administration</p><h1 className="mt-3 font-display text-3xl font-extrabold uppercase">New password.</h1>{token ? <ResetPasswordForm token={token} /> : <p className="mt-6 text-sm text-flame">This reset link is incomplete.</p>}<Link href="/admin/login" className="mt-5 block text-center text-xs font-bold text-muted hover:text-ink">Back to login</Link></div></div>;
}
