import type { Metadata } from "next";
import Link from "next/link";
import { BUSINESS } from "@/data/business";
import { MenuBrowser } from "@/components/menu/menu-browser";
import { ArrowRight, Clock, MapPin } from "@/components/icons";

export const metadata: Metadata = {
  title: "Menu",
  description:
    "Smash burgers, chicken burgers, salads, big plates, sides, breakfast and froyo at Babinda Burgers & Froyo. Order takeaway pickup online.",
};

export default function MenuPage() {
  return (
    <>
      <section className="van-hero relative isolate overflow-hidden border-b border-line text-paper">
        <div
          className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-2/3 bg-cover bg-center opacity-35 md:block"
          style={{
            backgroundImage:
              "linear-gradient(90deg,#2b211b,transparent),url('/images/sunset-wrap.svg')",
          }}
        />
        <div className="container-x relative py-12 md:py-16">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div>
              <p className="eyebrow text-mango">103 Munro Street, Babinda</p>
              <h1 className="display-hero mt-4 text-[clamp(3.5rem,13vw,8.5rem)] leading-[0.78]">
                The
                <br />
                menu<span className="text-mango">.</span>
              </h1>
              <p className="mt-6 max-w-[46ch] text-sm leading-relaxed text-paper/70 md:text-base">
                Everything is cooked to order. Order pickup online and pay at
                the counter — or wander in and say hello. Check each item for
                online availability.
              </p>
            </div>

            <div className="grid w-full max-w-sm gap-3">
              <div className="flex items-center gap-3 rounded-xl border border-paper/15 bg-paper/5 px-4 py-3">
                <Clock className="text-mango" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-paper">
                    Open every day
                  </p>
                  <p className="text-sm font-extrabold">10am – 8pm</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-paper/15 bg-paper/5 px-4 py-3">
                <MapPin className="text-mango" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-paper">
                    Pickup
                  </p>
                  <p className="text-sm font-extrabold">
                    {BUSINESS.address.display}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-xl bg-mango px-4 py-3 text-ink">
                <p className="text-xs font-extrabold uppercase tracking-[0.08em]">
                  15% locals discount with ID
                </p>
                <Link
                  href="/checkout"
                  className="flex size-8 items-center justify-center rounded-full bg-ink text-paper"
                  aria-label="Go to checkout"
                >
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <MenuBrowser />
    </>
  );
}
