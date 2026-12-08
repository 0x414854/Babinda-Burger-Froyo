"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BUSINESS, formatOpeningHours, isBusinessOpenNow } from "@/data/business";
import { useCart } from "@/components/cart/cart-provider";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { Bag, MapPin, MenuIcon, Phone, X } from "@/components/icons";

const NAV = [
  { href: "/menu", label: "Menu" },
  { href: "/#value", label: "Value meal" },
  { href: "/#froyo", label: "Froyo" },
  { href: "/#visit", label: "Visit" },
];

export function SiteHeader() {
  const { itemCount, openCart, menuById } = useCart();
  const links = NAV.filter(
    (item) =>
      item.href !== "/#value" || menuById.has("babinda-smash-value-meal"),
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState<boolean | null>(null);

  useEffect(() => {
    const updateOpeningStatus = () => setIsOpen(isBusinessOpenNow());
    updateOpeningStatus();
    const interval = window.setInterval(updateOpeningStatus, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <div className="bg-ink text-paper">
        <div className="container-x flex h-9 items-center justify-between gap-4 text-[10px] font-bold uppercase tracking-[0.16em]">
          <span className="flex items-center gap-2 text-mango">
            <span
              aria-label={isOpen === null ? "Checking opening status" : isOpen ? "Open now" : "Closed now"}
              className={`inline-block size-1.5 rounded-full ${
                isOpen === null ? "bg-muted" : isOpen ? "bg-leaf" : "bg-flame"
              }`}
            />
            {isOpen === null ? "Checking hours" : isOpen ? "Open now" : "Closed now"} ·{" "}
            {formatOpeningHours(BUSINESS.hours[0].open, BUSINESS.hours[0].close)}
          </span>
          <span className="hidden items-center gap-2 text-paper/80 sm:flex">
            <MapPin className="size-3.5" />
            {BUSINESS.address.display}
          </span>
          <a
            href={BUSINESS.phone.href}
            className="flex items-center gap-1.5 text-paper/80 transition hover:text-mango"
          >
            <Phone className="size-3.5" />
            {BUSINESS.phone.display}
          </a>
        </div>
      </div>

      <header
        className={`sticky top-0 z-40 border-b transition-all duration-300 ${
          scrolled
            ? "border-line/80 bg-cream/92 shadow-[0_10px_30px_-24px_rgba(18,22,14,0.6)] backdrop-blur-xl"
            : "border-transparent bg-cream"
        }`}
      >
        <div className="container-x flex h-[74px] items-center justify-between gap-4">
          <Link href="/" className="group flex items-center gap-3">
            <span
              aria-hidden="true"
              className="relative flex size-10 items-center justify-center rounded-full border-2 border-ink bg-linear-to-b from-mango to-[#e86f2d] transition group-hover:rotate-[-8deg]"
            >
              <span className="font-display text-lg font-extrabold leading-none">
                B
              </span>
              <span className="absolute -right-1 -top-1 size-3 rounded-full border-2 border-ink bg-flame" />
            </span>
            <span className="leading-none">
              <span className="block font-display text-[22px] font-extrabold uppercase leading-none tracking-[-0.05em]">
                Babinda
              </span>
              <span className="mt-0.5 block text-[9px] font-extrabold uppercase tracking-[0.2em] text-flame">
                Burgers &amp; Froyo
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="link-underline text-[12px] font-bold uppercase tracking-[0.12em] text-ink/80 transition hover:text-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/menu" className="btn btn-mango hidden sm:inline-flex">
              Order pickup
            </Link>
            <button
              type="button"
              onClick={openCart}
              className="relative flex size-11 items-center justify-center rounded-full border border-line bg-paper transition hover:border-ink"
              aria-label={`Open cart, ${itemCount} items`}
            >
              <Bag />
              {itemCount > 0 ? (
                <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full border-2 border-cream bg-flame text-[10px] font-extrabold text-paper">
                  {itemCount > 9 ? "9+" : itemCount}
                </span>
              ) : null}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex size-11 items-center justify-center rounded-full border border-line bg-paper lg:hidden"
              aria-label="Open navigation"
            >
              <MenuIcon />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex flex-col bg-cream lg:hidden">
          <div className="container-x flex h-[74px] items-center justify-between border-b border-line">
            <span className="font-display text-xl font-extrabold uppercase">
              Babinda
            </span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="flex size-11 items-center justify-center rounded-full border border-line bg-paper"
              aria-label="Close navigation"
            >
              <X />
            </button>
          </div>
          <nav className="container-x flex flex-1 flex-col justify-center gap-2">
            {links.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="group flex items-center justify-between border-b border-line py-5 font-display text-4xl font-bold uppercase tracking-[-0.04em]"
              >
                <span>{item.label}</span>
                <span className="serif text-xl text-flame">0{index + 1}</span>
              </Link>
            ))}
            <Link
              href="/menu"
              className="btn btn-primary mt-8 w-full"
              onClick={() => setMobileOpen(false)}
            >
              Order pickup
            </Link>
          </nav>
          <div className="container-x pb-10 text-sm text-muted">
            <p>{BUSINESS.address.display}</p>
            <p className="mt-1">{BUSINESS.phone.display}</p>
          </div>
        </div>
      ) : null}

      <CartDrawer />
    </>
  );
}
