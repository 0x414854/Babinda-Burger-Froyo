import type { Metadata } from "next";
import { getPickupDays } from "@/lib/pickup";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { BUSINESS } from "@/data/business";
import { ArrowRight, Check, Clock, MapPin } from "@/components/icons";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Choose a pickup time and place your Babinda Burgers & Froyo takeaway order. No online payment — pay at the counter.",
};

export default function CheckoutPage() {
  const days = getPickupDays();

  return (
    <>
      <section className="border-b border-line bg-cream">
        <div className="container-x py-8 md:py-10">
          <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
            <Link href="/menu" className="transition hover:text-ink">
              Menu
            </Link>
            <span>/</span>
            <span className="text-ink">Checkout</span>
          </nav>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-5">
            <div>
              <h1 className="display-lg">
                Almost <span className="serif normal-case text-flame">yours.</span>
              </h1>
              <p className="mt-2 max-w-[54ch] text-sm leading-relaxed text-muted">
                Pick a time, tell us who you are, and we&apos;ll have it ready. No
                online payment — settle up at the counter when you collect.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 text-[10px] font-bold uppercase tracking-[0.1em] text-muted">
              <span className="flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-2">
                <Clock className="size-3.5 text-flame" /> 15-min slots
              </span>
              <span className="flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-2">
                <MapPin className="size-3.5 text-flame" /> Munro Street
              </span>
              <span className="flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-2">
                <Check className="size-3.5 text-leaf" /> No booking fee
              </span>
            </div>
          </div>
        </div>
      </section>

      <CheckoutForm initialDays={days} />

      <section className="pb-16">
        <div className="container-x">
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-paper p-6 md:flex-row md:items-center">
            <div>
              <p className="font-display text-xl font-extrabold uppercase leading-none">
                Prefer to call?
              </p>
              <p className="mt-1.5 text-xs text-muted">
                Larger group or dietary question? We&apos;re happy to sort it on the
                phone.
              </p>
            </div>
            <a href={BUSINESS.phone.href} className="btn btn-outline">
              {BUSINESS.phone.display} <ArrowRight />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
