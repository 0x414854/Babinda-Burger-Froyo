import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/admin/forgot-password-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Forgot password", robots: { index: false, follow: false } };

export default function ForgotPasswordPage() {
  return <div className="flex min-h-dvh items-center justify-center bg-ink p-6"><div className="w-full max-w-md rounded-2xl bg-paper p-8 text-ink"><p className="eyebrow text-flame">Administration</p><h1 className="mt-3 font-display text-3xl font-extrabold uppercase">Forgot password.</h1><ForgotPasswordForm /><Link href="/admin/login" className="mt-5 block text-center text-xs font-bold text-muted hover:text-ink">Back to login</Link></div></div>;
}
