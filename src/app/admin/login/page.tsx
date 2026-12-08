import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { isAdminAuthenticated } from "@/lib/auth";
import { LoginForm } from "@/components/admin/login-form";
import { ArrowRight } from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Staff login",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  if (await isAdminAuthenticated()) redirect("/admin");
  const showDevHint =
    process.env.NODE_ENV !== "production" && !process.env.ADMIN_PASSWORD;

  return (
    <div className="flex min-h-dvh flex-col bg-ink text-paper">
      <div className="container-x flex h-20 items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-full border-2 border-paper/30 bg-mango font-display text-lg font-extrabold text-ink">
            B
          </span>
          <span className="font-display text-lg font-extrabold uppercase tracking-[-0.04em]">
            Babinda
          </span>
        </Link>
        <Link
          href="/"
          className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-paper/50 transition hover:text-paper"
        >
          Back to site <ArrowRight className="size-3.5" />
        </Link>
      </div>

      <div className="container-x flex flex-1 items-center justify-center py-10">
        <div className="grid w-full max-w-4xl overflow-hidden rounded-[2rem] border border-paper/15 bg-paper text-ink md:grid-cols-2">
          <div className="relative hidden flex-col justify-between overflow-hidden bg-leaf p-8 text-paper md:flex">
            <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-lime/20 blur-3xl" />
            <p className="eyebrow text-mango">Staff only</p>
            <div>
              <p className="font-display text-5xl font-extrabold uppercase leading-[0.85] tracking-[-0.06em]">
                The
                <br />
                kitchen
                <br />
                <span className="serif normal-case text-mango">dashboard.</span>
              </p>
              <p className="mt-4 max-w-[32ch] text-xs leading-relaxed text-paper/60">
                Confirm pickup orders, update the pass and keep the counter moving.
              </p>
            </div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-paper/40">
              103 Munro St · Babinda
            </p>
          </div>

          <div className="p-7 md:p-10">
            <p className="eyebrow text-flame">Administration</p>
            <h1 className="mt-3 font-display text-3xl font-extrabold uppercase leading-none tracking-[-0.05em]">
              Welcome back.
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Sign in to see incoming orders and update their status.
            </p>
            <LoginForm showDevHint={showDevHint} />
          </div>
        </div>
      </div>

      <p className="pb-8 text-center text-[10px] uppercase tracking-[0.16em] text-paper/30">
        Authorised staff only · Sessions expire after 12 hours
      </p>
    </div>
  );
}
