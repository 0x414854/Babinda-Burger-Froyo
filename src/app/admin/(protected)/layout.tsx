import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getAdminSecurityWarnings, isAdminAuthenticated } from "@/lib/auth";
import { LogoutButton } from "@/components/admin/logout-button";
import { OrdersNavLink } from "@/components/admin/orders-nav-link";
import { ArrowUpRight } from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kitchen admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const securityWarnings = await getAdminSecurityWarnings();

  return (
    <div className="min-h-dvh bg-[#f2ede1]">
      <header className="border-b border-paper/10 bg-ink text-paper">
        <div className="container-x flex min-h-16 flex-wrap items-center justify-between gap-2 py-3 sm:h-16 sm:flex-nowrap sm:gap-4 sm:py-0">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <Link href="/admin" aria-label="Babinda orders" className="flex items-center gap-2.5">
              <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-full border-2 border-paper/25 bg-mango font-display text-sm font-extrabold text-ink">
                B
              </span>
              <span className="hidden font-display text-base font-extrabold uppercase tracking-[-0.04em] min-[420px]:inline">
                Babinda
              </span>
            </Link>
            <span className="hidden h-5 w-px bg-paper/20 lg:block" />
            <span className="hidden text-[10px] font-bold uppercase tracking-[0.16em] text-paper/50 lg:block">
              Kitchen admin
            </span>
          </div>

          <div className="flex basis-full items-center justify-between gap-0 pt-1 sm:basis-auto sm:justify-start sm:gap-2 sm:pt-0">
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-1 rounded-full px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-paper/60 transition hover:text-paper sm:flex"
            >
              View site <ArrowUpRight className="size-3" />
            </Link>
            <OrdersNavLink />
            <Link
              href="/admin/menu"
              className="rounded-full px-1.5 py-2 text-[9px] font-bold uppercase tracking-[0.08em] text-paper/70 transition hover:text-paper sm:px-3 sm:text-[10px] sm:tracking-[0.12em]"
            >
              Menu
            </Link>
            <Link
              href="/admin/stats"
              className="rounded-full px-1.5 py-2 text-[9px] font-bold uppercase tracking-[0.08em] text-paper/70 transition hover:text-paper sm:px-3 sm:text-[10px] sm:tracking-[0.12em]"
            >
              Stats
            </Link>
            <Link
              href="/admin/password"
              className="rounded-full px-1.5 py-2 text-[9px] font-bold uppercase tracking-[0.08em] text-paper/70 transition hover:text-paper sm:px-3 sm:text-[10px] sm:tracking-[0.12em]"
            >
              Password
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>
      {securityWarnings.length ? (
        <div className="border-b border-flame/25 bg-flame/10 px-4 py-2 text-center text-[11px] font-semibold text-flame">
          Production security: {securityWarnings.join(" ")}
        </div>
      ) : null}
      <div className="container-x py-7 md:py-10">{children}</div>
    </div>
  );
}
