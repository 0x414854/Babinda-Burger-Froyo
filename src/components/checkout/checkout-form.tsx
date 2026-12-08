"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BUSINESS } from "@/data/business";
import { formatAUD } from "@/lib/money";
import type { PickupDay } from "@/lib/pickup";
import { describeSelections, resolveUnitPrice, useCart } from "@/components/cart/cart-provider";
import { UnavailableCartItem } from "@/components/cart/unavailable-item";
import {
  ArrowRight,
  Check,
  Clock,
  MapPin,
  Phone,
  Trash,
} from "@/components/icons";

type Props = { initialDays: PickupDay[] };

export function CheckoutForm({ initialDays }: Props) {
  const router = useRouter();
  const {
    items,
    menuById,
    hasUnavailableItems,
    refreshMenu,
    subtotalCents,
    itemCount,
    updateQuantity,
    removeItem,
    clearCart,
    hydrated,
  } = useCart();

  const [days, setDays] = useState(initialDays);
  const [day, setDay] = useState(initialDays[0]?.date ?? "");
  const [time, setTime] = useState(initialDays[0]?.slots[0]?.time ?? "");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const activeDay = useMemo(
    () => days.find((entry) => entry.date === day) ?? days[0],
    [days, day],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/pickup-slots", { signal: controller.signal, cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { days?: PickupDay[] } | null) => {
        if (!data?.days?.length) return;
        setDays(data.days);
        const stillValid = data.days.some(
          (entry) =>
            entry.date === day && entry.slots.some((slot) => slot.time === time),
        );
        if (!stillValid) {
          setDay(data.days[0].date);
          setTime(data.days[0].slots[0]?.time ?? "");
        }
      })
      .catch(() => undefined);
    return () => controller.abort();
    // Only refresh once on mount; the server revalidates on submit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function selectDay(date: string) {
    setDay(date);
    const next = days.find((entry) => entry.date === date);
    setTime(next?.slots[0]?.time ?? "");
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrors([]);
    if (!items.length) {
      setErrors(["Your cart is empty."]);
      return;
    }
    if (hasUnavailableItems) {
      setErrors(["Remove unavailable items before submitting your order."]);
      return;
    }
    if (!time || !day) {
      setErrors(["Please choose a pickup time."]);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          customer: {
            name,
            phone,
            email,
            ...(notes.trim() ? { notes: notes.trim() } : {}),
          },
          pickupDate: day,
          pickupTime: time,
          expectedSubtotalCents: subtotalCents,
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            selections: item.selections,
            ...(item.note ? { note: item.note } : {}),
          })),
          website,
        }),
      });
      const data = (await response.json()) as {
        id?: string;
        error?: string;
        code?: string;
        issues?: string[];
      };
      if (!response.ok || !data.id) {
        setErrors(
          data.issues?.length
            ? data.issues
            : [data.error ?? "We couldn't place your order. Please try again."],
        );
        if (data.code === "menu_changed") {
          await refreshMenu();
        } else if (response.status === 409) {
          const refreshed = await fetch("/api/pickup-slots", { cache: "no-store" });
          const next = (await refreshed.json()) as { days?: PickupDay[] };
          if (next.days?.length) {
            setDays(next.days);
            setDay(next.days[0].date);
            setTime(next.days[0].slots[0]?.time ?? "");
          }
        }
        return;
      }
      clearCart();
      router.push(`/order/${data.id}?new=1`);
    } catch {
      setErrors(["Couldn't reach the kitchen. Check your connection and try again."]);
    } finally {
      setSubmitting(false);
    }
  }

  if (hydrated && items.length === 0) {
    return (
      <div className="container-x py-16 md:py-24">
        <div className="mx-auto max-w-lg rounded-[2rem] border border-line bg-paper p-8 text-center md:p-12">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-mango font-display text-2xl font-extrabold">
            0
          </span>
          <h1 className="display-lg mt-6">Your bag is empty.</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Add a burger, some chips and maybe a froyo run to get started. Pickup
            orders are usually ready in 25–40 minutes.
          </p>
          <Link href="/menu" className="btn btn-primary mt-7">
            Browse the menu <ArrowRight />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="container-x pb-20 pt-8 md:pt-12">
      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
        <div className="space-y-8">
          <section>
            <div className="flex items-start gap-3 border-b border-line pb-4">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-extrabold text-paper">
                01
              </span>
              <div>
                <h2 className="font-display text-2xl font-extrabold uppercase leading-none tracking-[-0.04em]">
                  Pickup time
                </h2>
                <p className="mt-1.5 text-xs text-muted">
                  Choose when you&apos;d like to collect. The kitchen confirms every
                  order.
                </p>
              </div>
            </div>

            <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
              {days.map((entry) => (
                <button
                  key={entry.date}
                  type="button"
                  onClick={() => selectDay(entry.date)}
                  className={`shrink-0 rounded-full border px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.08em] transition ${
                    entry.date === day
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-paper hover:border-ink"
                  }`}
                >
                  {entry.label}
                </button>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5">
              {(activeDay?.slots ?? []).map((slot) => (
                <button
                  key={slot.time}
                  type="button"
                  onClick={() => setTime(slot.time)}
                  className={`rounded-xl border px-2 py-3 text-sm font-bold transition ${
                    time === slot.time
                      ? "border-ink bg-mango"
                      : "border-line bg-paper hover:border-ink/40"
                  }`}
                >
                  {slot.label}
                </button>
              ))}
            </div>
            {!activeDay?.slots.length ? (
              <p className="mt-3 rounded-lg bg-flame/10 px-3 py-2 text-xs font-semibold text-flame">
                No pickup slots left for this day. Please choose another day or call
                the shop.
              </p>
            ) : null}
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted">
              <Clock className="size-3.5" /> Minimum 25 minutes notice. Slots are
              confirmed by the kitchen.
            </p>
          </section>

          <section>
            <div className="flex items-start gap-3 border-b border-line pb-4">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-extrabold text-paper">
                02
              </span>
              <div>
                <h2 className="font-display text-2xl font-extrabold uppercase leading-none tracking-[-0.04em]">
                  Your details
                </h2>
                <p className="mt-1.5 text-xs text-muted">
                  We&apos;ll email a receipt and confirmation. We only call if there&apos;s
                  a problem.
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="checkout-name" className="label">
                  Name
                </label>
                <input
                  id="checkout-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="field"
                  autoComplete="name"
                  placeholder="First and last name"
                  required
                  minLength={2}
                  maxLength={80}
                />
              </div>
              <div>
                <label htmlFor="checkout-phone" className="label">
                  Mobile
                </label>
                <input
                  id="checkout-phone"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className="field"
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="04xx xxx xxx"
                  required
                />
              </div>
              <div>
                <label htmlFor="checkout-email" className="label">
                  Email
                </label>
                <input
                  id="checkout-email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="field"
                  autoComplete="email"
                  type="email"
                  placeholder="you@example.com"
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="checkout-notes" className="label">
                  Order notes <span className="normal-case text-muted">(optional)</span>
                </label>
                <textarea
                  id="checkout-notes"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  className="field resize-none"
                  rows={3}
                  maxLength={500}
                  placeholder="Allergies, dietary requirements, extra sauce, arrival notes…"
                />
              </div>
              <div className="hidden" aria-hidden>
                <label htmlFor="checkout-website">Website</label>
                <input
                  id="checkout-website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="rounded-[1.5rem] border-2 border-ink/10 bg-cream p-5 sm:p-6">
            <div className="flex items-start gap-3 border-b border-ink/15 pb-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-extrabold text-paper">
                03
              </span>
              <div>
                <h2 className="font-display text-3xl font-extrabold uppercase leading-none tracking-[-0.04em]">
                  How it works
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Ordering is simple: reserve your pickup, then pay when you arrive.
                </p>
              </div>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                "Place your order — no payment online.",
                "We confirm it by email within opening hours.",
                "Collect at the counter and pay in store.",
              ].map((line, index) => (
                <div
                  key={line}
                  className="flex items-start gap-3 rounded-xl border border-ink/10 bg-paper p-4 text-sm leading-snug text-ink"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-mango text-xs font-extrabold text-ink">
                    {index + 1}
                  </span>
                  <span className="font-semibold">{line}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-[98px] lg:self-start">
          <div className="overflow-hidden rounded-[1.5rem] border border-line bg-paper">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-display text-xl font-extrabold uppercase tracking-[-0.03em]">
                Your order
              </h2>
              <span className="rounded-full bg-cream px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em] text-muted">
                {itemCount} items
              </span>
            </div>

            <ul className="max-h-[45vh] space-y-3 overflow-y-auto px-5 py-4 lg:max-h-none">
              {items.map((item) => {
                const product = menuById.get(item.productId);
                if (!product?.orderable) {
                  return <UnavailableCartItem key={item.key} name={product?.name} onRemove={() => removeItem(item.key)} />;
                }
                const unit = resolveUnitPrice(product, item.selections);
                const description = describeSelections(product, item.selections);
                return (
                  <li key={item.key} className="flex gap-3">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-line">
                      <Image
                        src={product.image}
                        alt={product.imageAlt}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-extrabold leading-snug">
                          {item.quantity}× {product.name}
                        </p>
                        <p className="shrink-0 text-xs font-extrabold">
                          {formatAUD(unit * item.quantity)}
                        </p>
                      </div>
                      {description.length ? (
                        <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-muted">
                          {description.join(" · ")}
                        </p>
                      ) : null}
                      {item.note ? (
                        <p className="mt-0.5 text-[10px] italic text-muted">
                          “{item.note}”
                        </p>
                      ) : null}
                      <div className="mt-1.5 flex items-center justify-between">
                        <div className="flex items-center gap-2 rounded-full border border-line px-2 py-0.5 text-xs">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity - 1)}
                            className="text-muted transition hover:text-ink"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="text-[11px] font-extrabold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity + 1)}
                            className="text-muted transition hover:text-ink"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          className="text-muted transition hover:text-flame"
                          aria-label={`Remove ${product.name}`}
                        >
                          <Trash />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="border-t border-line bg-cream/60 px-5 py-4">
              <div className="flex justify-between text-xs text-muted">
                <span>Subtotal</span>
                <span>{formatAUD(subtotalCents)}</span>
              </div>
              <div className="mt-1 flex justify-between text-xs text-muted">
                <span>Booking fee</span>
                <span>{formatAUD(0)}</span>
              </div>
              <div className="mt-3 flex justify-between border-t border-line pt-3">
                <span className="text-sm font-extrabold uppercase tracking-wide">
                  Total
                </span>
                <span className="font-display text-xl font-extrabold">
                  {formatAUD(subtotalCents)}
                </span>
              </div>
              <p className="mt-1 text-[10px] text-muted">
                Pay at the counter. Prices include GST. Public holiday surcharge may
                apply.
              </p>

              {errors.length ? (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-flame/30 bg-flame/10 px-3 py-3 text-xs text-ink"
                >
                  <p className="font-extrabold text-flame">Please check this:</p>
                  <ul className="mt-1 list-inside list-disc space-y-0.5">
                    {errors.map((error) => (
                      <li key={error}>{error}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {hasUnavailableItems ? (
                <p className="mt-4 text-xs font-bold text-flame">Remove unavailable items to continue.</p>
              ) : null}
              <button
                type="submit"
                disabled={submitting || !items.length || hasUnavailableItems}
                className="btn btn-primary mt-4 w-full disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  "Sending to the kitchen…"
                ) : (
                  <>
                    Place pickup order <ArrowRight />
                  </>
                )}
              </button>
              <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[10px] text-muted">
                <Check className="size-3.5 text-leaf" /> No payment taken online
              </p>
            </div>
          </div>

          <div className="mt-3 grid gap-2 text-[11px] text-muted">
            <a
              href={BUSINESS.maps.directions}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-3 transition hover:border-ink hover:text-ink"
            >
              <MapPin className="text-flame" /> {BUSINESS.address.display}
            </a>
            <a
              href={BUSINESS.phone.href}
              className="flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-3 transition hover:border-ink hover:text-ink"
            >
              <Phone className="text-flame" /> Need a hand? {BUSINESS.phone.display}
            </a>
          </div>
        </aside>
      </div>
    </form>
  );
}
