import Link from "next/link";
import { BUSINESS, formatOpeningHours } from "@/data/business";
import { Facebook, Instagram, ArrowUpRight, MapPin, Phone } from "@/components/icons";

export function SiteFooter({ showValueMeal }: { showValueMeal: boolean }) {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-ink text-paper">
      <div className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-leaf/40 blur-3xl" />
      <div className="pointer-events-none absolute -left-24 bottom-0 size-72 rounded-full bg-flame/20 blur-3xl" />

      <div className="container-x relative py-14 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr_0.8fr_1fr]">
          <div>
            <p className="eyebrow text-mango">Best in the Tropics</p>
            <p className="mt-4 max-w-xs font-display text-3xl font-bold uppercase leading-[0.95] tracking-[-0.04em] md:text-4xl">
              Smash burgers,
              <br />
              cold shakes,
              <br />
              <span className="serif text-4xl text-lime md:text-5xl">tropical froyo.</span>
            </p>
            <div className="mt-6 flex gap-2">
              <a
                href={BUSINESS.socials.facebook}
                target="_blank"
                rel="noreferrer"
                className="flex size-10 items-center justify-center rounded-full border border-paper/25 transition hover:border-mango hover:text-mango"
                aria-label="Babinda Burgers & Froyo on Facebook"
              >
                <Facebook />
              </a>
              <a
                href={BUSINESS.socials.instagram}
                target="_blank"
                rel="noreferrer"
                className="flex size-10 items-center justify-center rounded-full border border-paper/25 transition hover:border-mango hover:text-mango"
                aria-label="Babinda Burgers & Froyo on Instagram"
              >
                <Instagram />
              </a>
            </div>
          </div>

          <div>
            <h2 className="eyebrow text-paper/60">Explore</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { href: "/menu", label: "Full menu" },
                { href: "/checkout", label: "Start an order" },
                ...(showValueMeal ? [{ href: "/#value", label: "Value meal" }] : []),
                { href: "/#froyo", label: "Froyo bar" },
                { href: "/#visit", label: "Find us" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-paper/70 transition hover:text-mango"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="eyebrow text-paper/60">Opening hours</h2>
            <ul className="mt-4 space-y-1.5 text-sm text-paper/70">
              {BUSINESS.hours.map((day) => (
                <li key={day.day} className="flex justify-between gap-4">
                  <span>{day.short}</span>
                  <span className="tabular-nums">{formatOpeningHours(day.open, day.close)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] leading-relaxed text-paper/60">
              Kitchen closes 30 minutes before the doors. Public holiday hours may
              differ — call ahead.
            </p>
          </div>

          <div>
            <h2 className="eyebrow text-paper/60">Find us</h2>
            <a
              href={BUSINESS.maps.directions}
              target="_blank"
              rel="noreferrer"
              className="mt-4 flex items-start gap-2 text-sm text-paper/70 transition hover:text-mango"
            >
              <MapPin className="mt-0.5 shrink-0" />
              <span>
                {BUSINESS.address.street}
                <br />
                {BUSINESS.address.locality} {BUSINESS.address.region}{" "}
                {BUSINESS.address.postcode}
              </span>
            </a>
            <a
              href={BUSINESS.phone.href}
              className="mt-3 flex items-center gap-2 text-sm text-paper/70 transition hover:text-mango"
            >
              <Phone /> {BUSINESS.phone.display}
            </a>
            <a
              href={`mailto:${BUSINESS.email}`}
              className="mt-3 block break-all text-sm text-paper/70 transition hover:text-mango"
            >
              {BUSINESS.email}
            </a>
            <Link href="/admin" className="mt-5 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.18em] text-paper/60 transition hover:text-paper">
              Staff login <ArrowUpRight className="size-3" />
            </Link>
          </div>
        </div>

        <div className="mt-14 border-t border-paper/15 pt-8">
          <p
            aria-hidden="true"
            className="select-none whitespace-nowrap text-center font-display text-[16vw] font-extrabold uppercase leading-[0.72] tracking-[-0.07em] text-transparent [-webkit-text-stroke:1px_rgba(248,241,224,0.14)] md:text-[13rem]"
          >
            Babinda
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-paper/15 pt-6 text-[11px] text-paper/60 md:flex-row md:items-center md:justify-between">
          <div>
            <p>
              © {year} {BUSINESS.name}. Proudly locally owned in Babinda, Far North
              Queensland.
            </p>
            <p className="mt-2">
              Powered with 🖤 by{" "}
              <a
                href="https://www.arthurbarraud.me"
                target="_blank"
                rel="noopener noreferrer"
                className="transition hover:text-mango"
              >
                Simplitech - Arthur BARRAUD
              </a>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy" className="transition hover:text-paper">
              Privacy
            </Link>
            <Link href="/terms" className="transition hover:text-paper">
              Terms
            </Link>
            <span>{BUSINESS.offers.publicHolidaySurcharge}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
