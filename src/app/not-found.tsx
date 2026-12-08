import Link from "next/link";
import type { Metadata } from "next";
import { BUSINESS } from "@/data/business";
import { ArrowRight } from "@/components/icons";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-cream">
      <header className="border-b border-line">
        <div className="container-x flex h-[74px] items-center">
          <Link href="/" className="group flex items-center gap-3">
            <span className="relative flex size-10 items-center justify-center rounded-full border-2 border-ink bg-mango transition group-hover:rotate-[-8deg]">
              <span className="font-display text-lg font-extrabold leading-none">B</span>
              <span className="absolute -right-1 -top-1 size-3 rounded-full border-2 border-ink bg-flame" />
            </span>
            <span className="leading-none">
              <span className="block font-display text-[22px] font-extrabold uppercase leading-none tracking-[-0.05em]">
                Babinda
              </span>
              <span className="mt-0.5 block text-[9px] font-bold uppercase tracking-[0.24em] text-muted">
                Burgers &amp; Froyo
              </span>
            </span>
          </Link>
        </div>
      </header>

      <main className="container-x flex flex-1 flex-col items-center justify-center py-16 text-center md:py-24">
        <p className="eyebrow text-flame">404</p>
        <h1 className="display-xl mt-4 max-w-[16ch]">
          This one&apos;s <span className="serif normal-case text-leaf">off menu.</span>
        </h1>
        <p className="mt-4 max-w-[46ch] text-sm leading-relaxed text-muted">
          The page you were looking for has moved or never existed. The burgers,
          chips and froyo are still exactly where you left them.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/menu" className="btn btn-primary">
            Browse the menu <ArrowRight />
          </Link>
          <Link href="/" className="btn btn-outline">
            Back home
          </Link>
        </div>
        <p className="mt-8 text-[11px] text-muted">
          Or call the shop on{" "}
          <a href={BUSINESS.phone.href} className="font-bold text-ink">
            {BUSINESS.phone.display}
          </a>
        </p>
      </main>
    </div>
  );
}
