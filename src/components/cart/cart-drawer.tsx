"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { UnavailableCartItem } from "@/components/cart/unavailable-item";
import { formatAUD } from "@/lib/money";
import { describeSelections, resolveUnitPrice, useCart } from "@/components/cart/cart-provider";
import { ArrowRight, Minus, Plus, Trash, X } from "@/components/icons";

export function CartDrawer() {
  const {
    items,
    menuById,
    hasUnavailableItems,
    itemCount,
    subtotalCents,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCart();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, closeCart]);

  return (
    <div
      className={`fixed inset-0 z-50 transition ${
        isOpen ? "pointer-events-auto" : "pointer-events-none"
      }`}
      aria-hidden={!isOpen}
      inert={!isOpen}
    >
      <button
        type="button"
        tabIndex={isOpen ? 0 : -1}
        onClick={closeCart}
        aria-label="Close cart"
        className={`absolute inset-0 bg-ink/45 backdrop-blur-[2px] transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your cart"
        className={`absolute right-0 top-0 flex h-full w-full max-w-[440px] flex-col bg-cream shadow-2xl transition-transform duration-400 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-5">
          <div>
            <p className="eyebrow text-muted">Pickup order</p>
            <h2 className="mt-1 font-display text-2xl font-extrabold uppercase tracking-[-0.04em]">
              Your bag{" "}
              <span className="font-sans text-sm font-bold tracking-normal text-muted">
                ({itemCount})
              </span>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="flex size-10 items-center justify-center rounded-full border border-line bg-paper transition hover:border-ink"
            aria-label="Close cart"
          >
            <X />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="flex size-20 items-center justify-center rounded-full border-2 border-dashed border-line bg-paper">
              <span className="font-display text-3xl font-extrabold text-flame">0</span>
            </div>
            <h3 className="mt-6 font-display text-2xl font-bold uppercase">Nothing in the bag yet.</h3>
            <p className="mt-2 max-w-[28ch] text-sm leading-relaxed text-muted">
              Smash burgers, crispy chips and tropical froyo are waiting. Let&apos;s fix
              that.
            </p>
            <Link href="/menu" onClick={closeCart} className="btn btn-primary mt-6">
              Browse the menu <ArrowRight />
            </Link>
          </div>
        ) : (
          <>
            <div className="hide-native-scrollbar flex-1 overflow-y-auto px-5 py-4">
              <ul className="space-y-3">
                {items.map((item) => {
                  const product = menuById.get(item.productId);
                  if (!product?.orderable) {
                    return <UnavailableCartItem key={item.key} name={product?.name} onRemove={() => removeItem(item.key)} />;
                  }
                  const unit = resolveUnitPrice(product, item.selections);
                  const description = describeSelections(product, item.selections);
                  return (
                    <li
                      key={item.key}
                      className="flex gap-3 rounded-2xl border border-line bg-paper p-3"
                    >
                      <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-line">
                        <Image
                          src={product.image}
                          alt={product.imageAlt}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-extrabold leading-snug">
                            {product.name}
                          </h3>
                          <span className="shrink-0 text-sm font-extrabold">
                            {formatAUD(unit * item.quantity)}
                          </span>
                        </div>
                        {description.length ? (
                          <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-muted">
                            {description.join(" · ")}
                          </p>
                        ) : null}
                        {item.note ? (
                          <p className="mt-0.5 line-clamp-1 text-[11px] italic text-muted">
                            “{item.note}”
                          </p>
                        ) : null}
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center rounded-full border border-line">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity - 1)}
                              className="flex size-7 items-center justify-center rounded-full transition hover:bg-cream"
                              aria-label={`Decrease ${product.name}`}
                            >
                              <Minus />
                            </button>
                            <span className="w-6 text-center text-xs font-extrabold">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity + 1)}
                              className="flex size-7 items-center justify-center rounded-full transition hover:bg-cream"
                              aria-label={`Increase ${product.name}`}
                            >
                              <Plus />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-muted transition hover:text-flame"
                          >
                            <Trash /> Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-4 rounded-2xl bg-lime/40 p-4 text-xs leading-relaxed text-ink/80">
                <strong className="block font-bold uppercase tracking-wide">
                  Pickup only · Pay in store
                </strong>
                No online payment is taken. We&apos;ll have your order ready at the
                counter.
              </div>
            </div>

            <div className="border-t border-line bg-paper px-5 py-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">Subtotal</span>
                <span className="text-lg font-extrabold">{formatAUD(subtotalCents)}</span>
              </div>
              <p className="mt-1 text-[11px] text-muted">
                Public holiday surcharge may apply. No booking fee.
              </p>
              {hasUnavailableItems ? (
                <p className="mt-4 text-sm font-bold text-flame">Remove unavailable items to continue.</p>
              ) : (
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="btn btn-primary mt-4 w-full"
                >
                  Continue to pickup details <ArrowRight />
                </Link>
              )}
              <button
                type="button"
                onClick={closeCart}
                className="mt-2 w-full text-center text-[11px] font-bold uppercase tracking-widest text-muted transition hover:text-ink"
              >
                Keep browsing
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
