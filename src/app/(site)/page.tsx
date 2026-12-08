import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { BUSINESS, formatOpeningHours } from "@/data/business";
import { formatMenuPrice } from "@/data/menu";
import { getPublicMenu } from "@/lib/menu-store";
import { BurgerHero } from "@/components/burger-hero";
import { Marquee } from "@/components/marquee";
import { Reveal } from "@/components/reveal";
import { ReviewCards } from "@/components/site/review-cards";
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Leaf,
  MapPin,
  Phone,
  Star,
} from "@/components/icons";

export const metadata: Metadata = {
  title: "Best in the Tropics",
  description:
    "Smash burgers, crispy chips and tropical frozen yoghurt at 103 Munro Street, Babinda. Order takeaway pickup online, seven days a week.",
};

const signatures = [
  "daintree-aussie",
  "mirriwinni-fried-chicken",
  "boulders-smashed-beef",
];

const reviews = [
  {
    quote:
      "A great burger spot! The burgers were delicious, the service was friendly, and I had a really good time. Definitely worth stopping by if you're in Babinda!",
    name: "Australia",
    source: "Google review",
  },
  {
    quote:
      "Five stars across the bat! We travelled especially from Cairns and weren’t disappointed! Chris was AWESOME! In store needs aircon, considering the humidity, But overall, good vibe and food! I got the Daintree burger with Calamari and shakes - never had a burger taste so good!! Definitely recommend 💯💯",
    name: "Tee Says",
    source: "Google review",
  },
  {
    quote:
      "Absolutely delicious! The burgers were fresh, juicy and packed with flavour, and the froyo was the perfect sweet treat afterwards. Such a great little spot with friendly service and amazing food. Definitely worth a visit if you’re in Babinda. We’ll absolutely be back!",
    name: "Brand Hutt",
    source: "Google review",
  },
  {
    quote:
      "The chips are the tastiest perfectly cooked that i have ever eaten. The burgers are delicious. The young girl serving was very pleasant and welcoming. Food was ready very quick, no long wait. We will be back!",
    name: "Lisa G",
    source: "Google review",
  },
  {
    quote:
      "These burgers were packed with love and tasted great I was a little stapical at first then the food came out and I was wow that was delicious!",
    name: "Mikey",
    source: "Google review",
  },
  {
    quote:
      "Such good food and amazing service! The staff were very friendly and attentive. Definitely recommend this place! 🍔🥰",
    name: "Renata Nogueira",
    source: "Google review",
  },
  {
    quote:
      "Such a great little spot! The service was so accommodating and welcoming from start to finish. The food was fresh, full of flavour, and absolutely delicious. Safe to say we left with full bellies and very happy! We can’t wait to come back!",
    name: "Shakira Bekkers",
    source: "Google review",
  },
  {
    quote:
      "Had a great experience today, burgers and chips came out fast and hot and the chicken salad was fresh and tasty. Best burger I've ever had.",
    name: "Ian Daubney",
    source: "Google review",
  },
  {
    quote:
      "The burgers were very fresh and really tasty. Awesome spot for a family lunch. Quick service and well priced",
    name: "Dave Clark",
    source: "Google review",
  },
];

function Stamp() {
  return (
    <div className="pointer-events-none absolute top-[51px] -left-14 z-20 hidden size-28 animate-spin-slow md:block lg:-left-16">
      <svg viewBox="0 0 120 120" className="size-full">
        <defs>
          <path
            id="stamp-path"
            d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0"
          />
        </defs>
        <circle
          cx="60"
          cy="60"
          r="58"
          fill="#ffb703"
          stroke="#12160e"
          strokeWidth="2"
        />
        <circle
          cx="60"
          cy="60"
          r="33"
          fill="none"
          stroke="#12160e"
          strokeWidth="1"
          strokeDasharray="2 4"
        />
        <text
          fill="#12160e"
          fontSize="9.4"
          fontWeight="800"
          letterSpacing="2.2"
          fontFamily="Manrope, sans-serif"
        >
          <textPath href="#stamp-path" startOffset="0%">
            BABINDA BURGERS &amp; FROYO · BEST IN THE TROPICS ·
          </textPath>
        </text>
        <text
          x="60"
          y="56"
          textAnchor="middle"
          fill="#12160e"
          fontSize="20"
          fontWeight="800"
          fontFamily="Bricolage Grotesque, sans-serif"
        >
          100%
        </text>
        <text
          x="60"
          y="70"
          textAnchor="middle"
          fill="#12160e"
          fontSize="8"
          fontWeight="800"
          letterSpacing="1.5"
          fontFamily="Manrope, sans-serif"
        >
          TROPICAL
        </text>
      </svg>
    </div>
  );
}

export default async function HomePage() {
  const menu = await getPublicMenu();
  const byId = new Map(menu.map((product) => [product.id, product]));
  const classic = byId.get("babinda-smashed-beef");
  const base = BUSINESS.siteUrl.replace(/\/$/, "");
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: BUSINESS.name,
    description: BUSINESS.description,
    url: base,
    telephone: BUSINESS.phone.display,
    email: BUSINESS.email,
    image: `${base}/images/hero-burger.webp`,
    menu: `${base}/menu`,
    priceRange: "$$",
    servesCuisine: ["Burgers", "Australian", "Frozen Yoghurt"],
    currenciesAccepted: "AUD",
    paymentAccepted: "Cash, EFTPOS, Credit Card",
    acceptsReservations: false,
    address: {
      "@type": "PostalAddress",
      streetAddress: BUSINESS.address.street,
      addressLocality: BUSINESS.address.locality,
      addressRegion: BUSINESS.address.region,
      postalCode: BUSINESS.address.postcode,
      addressCountry: BUSINESS.address.countryCode,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: BUSINESS.coordinates.latitude,
      longitude: BUSINESS.coordinates.longitude,
    },
    openingHoursSpecification: BUSINESS.hours.map((day) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${day.day}`,
      opens: day.open,
      closes: day.close,
    })),
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: BUSINESS.rating.value,
      reviewCount: BUSINESS.rating.count,
      bestRating: 5,
    },
    sameAs: [BUSINESS.socials.facebook, BUSINESS.socials.instagram],
    potentialAction: {
      "@type": "OrderAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${base}/menu`,
        actionPlatform: [
          "https://schema.org/DesktopWebPlatform",
          "https://schema.org/MobileWebPlatform",
        ],
      },
      deliveryMethod: "https://schema.org/OnSitePickup",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      {/* HERO */}
      <section className="van-hero relative overflow-hidden pb-12 pt-8 text-paper md:pb-20 md:pt-14">
        <div className="container-x relative grid items-center gap-10 md:grid-cols-[1.05fr_0.95fr] md:gap-7">
          <div className="relative z-10">
            <div className="flex flex-wrap items-center gap-3">
              <span className="tag border-paper/25 bg-ink/60 text-paper">
                <span className="size-1.5 rounded-full bg-lime" />
                Open 7 days
              </span>
              <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-paper/85">
                <Star className="size-3.5 text-mango" />
                {BUSINESS.rating.value} · {BUSINESS.rating.count} Google reviews
              </span>
            </div>

            <h1 className="display-hero van-hero-title mt-6">
              Best in
              <br /> <span className="van-hero-highlight">The Tropics.</span>
            </h1>

            <p className="mt-7 max-w-[46ch] text-base leading-relaxed text-paper/85 md:text-lg">
              Smashed-to-order beef, crispy-edged chicken and creamy froyo, made
              with tropical North Queensland flavour on Munro Street.{" "}
              <span className="serif text-xl text-mango md:text-2xl">
                Order ahead, skip the wait.
              </span>
            </p>

            <div className="mt-8 flex flex-col flex-wrap gap-3 sm:flex-row">
              <Link href="/menu" className="btn btn-mango">
                Order pickup <ArrowRight />
              </Link>
              <Link
                href="/#visit"
                className="btn border border-paper/55 text-paper hover:border-paper hover:bg-paper hover:text-ink"
              >
                Find the shop <MapPin />
              </Link>
            </div>

            <div className="mt-9 grid max-w-lg grid-cols-3 gap-3 border-t border-paper/25 pt-6">
              <div>
                <p className="font-display text-2xl font-extrabold leading-none">
                  10am
                </p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-paper/75">
                  Doors open
                </p>
              </div>
              <div className="border-x border-paper/25 px-3 sm:px-4">
                <p className="font-display text-2xl font-extrabold leading-none">
                  15 min
                </p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-paper/75">
                  Pickup slots
                </p>
              </div>
              <div className="pl-1">
                <p className="font-display text-2xl font-extrabold leading-none">
                  $0
                </p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-paper/75">
                  Booking fees
                </p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[560px] md:max-w-none">
            <div className="relative aspect-square rotate-[1.5deg] overflow-hidden rounded-[2rem] border-2 border-mango/60 bg-ink shadow-[10px_12px_0_#100d0b] md:rounded-[2.5rem]">
              <BurgerHero />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 border-t border-mango/35 bg-ink/90 px-4 py-3 sm:px-6 sm:py-4">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="eyebrow text-mango">The local order</p>
                    <p className="mt-1 font-display text-lg font-extrabold uppercase leading-none text-paper sm:text-2xl">
                      Smash. Chips. Froyo.
                    </p>
                  </div>
                  <span className="sticker size-10 shrink-0 rotate-[-8deg] bg-lime text-center text-[7px] leading-[1.15] sm:size-14 sm:text-[9px]">
                    Locally
                    <br />
                    owned
                  </span>
                </div>
              </div>
            </div>

            {classic?.orderable ? (
              <div className="absolute -right-1 top-5 max-w-[68%] rotate-[6deg] rounded-2xl border-2 border-ink bg-mango px-3 py-2 text-ink shadow-[4px_4px_0_#12160e] sm:-right-3 sm:top-8 sm:px-4 sm:py-3 md:-right-5">
                <p className="eyebrow text-ink">
                  The classic · {formatMenuPrice(classic)}
                </p>
                <p className="mt-0.5 font-display text-sm font-extrabold leading-none sm:text-lg">
                  {classic.name}
                </p>
              </div>
            ) : null}

            <Stamp />
          </div>
        </div>
      </section>

      <Marquee />

      {/* SIGNATURES */}
      <section className="pb-16 md:pb-24">
        <div className="container-x">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="eyebrow flex items-center gap-2 text-flame">
                  <span className="h-px w-8 bg-flame" /> The hall of fame
                </p>
                <h2 className="display-xl mt-4 max-w-[14ch]">
                  Order the
                  <br />
                  <span className="serif normal-case text-flame">
                    good stuff.
                  </span>
                </h2>
              </div>
              <Link
                href="/menu"
                className="group inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em]"
              >
                See the full menu
                <span className="flex size-9 items-center justify-center rounded-full border border-ink transition group-hover:bg-ink group-hover:text-paper">
                  <ArrowUpRight />
                </span>
              </Link>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {signatures.map((id, index) => {
              const product = byId.get(id);
              if (!product) return null;
              return (
                <Reveal key={id} delay={index * 90}>
                  <Link
                    href={`/menu#${product.id}`}
                    className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line bg-paper transition hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(18,22,14,0.55)]"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-line">
                      <Image
                        src={product.image}
                        alt={product.imageAlt}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition duration-700 group-hover:scale-[1.04]"
                      />
                      <span className="absolute left-4 top-4 tag border-ink/10 bg-cream/90 backdrop-blur">
                        0{index + 1}
                      </span>
                      {product.badge ? (
                        <span className="sticker absolute -bottom-2 right-4 rotate-[-4deg] px-3 py-1.5 text-[9px]">
                          {product.badge}
                        </span>
                      ) : null}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-xl font-extrabold leading-tight tracking-[-0.03em]">
                          {product.name}
                        </h3>
                        <p className="shrink-0 rounded-full bg-mango px-3 py-1 text-xs font-extrabold">
                          {formatMenuPrice(product)}
                        </p>
                      </div>
                      <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-muted">
                        {product.description}
                      </p>
                      <p className="mt-auto pt-4 text-[10px] font-extrabold uppercase tracking-[0.16em] text-flame">
                        {product.soldOut
                          ? "Sold out"
                          : product.orderable
                            ? "Customise & add →"
                            : "In store only"}
                      </p>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* STORY / FROYO */}
      <section
        id="froyo"
        className="scroll-mt-24 bg-leaf py-16 text-paper md:py-24"
      >
        <div className="container-x grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal className="order-2 lg:order-1">
            <p className="eyebrow text-lime">The sweet finish</p>
            <h2 className="display-xl mt-4">
              Froyo
              <br />
              <span className="serif normal-case text-mango">
                in the tropics.
              </span>
            </h2>
            <p className="mt-6 max-w-[44ch] text-sm leading-relaxed text-paper/70 md:text-base">
              Creamy self-serve frozen yoghurt with a rotating flavour board and
              a toppings bar built for hot Queensland afternoons. Original and
              coconut are the constants; salted caramel and friends rotate
              through.
            </p>
            <ul className="mt-7 grid gap-2 sm:grid-cols-2">
              {[
                { name: "Original", note: "The everyday swirl" },
                { name: "Coconut", note: "Tropical, creamy" },
                { name: "Salted caramel", note: "Rotating favourite" },
                { name: "Toppings bar", note: "Build your own" },
              ].map((flavour) => (
                <li
                  key={flavour.name}
                  className="flex items-center justify-between gap-3 rounded-xl border border-paper/15 bg-paper/5 px-4 py-3"
                >
                  <span className="text-sm font-extrabold">{flavour.name}</span>
                  <span className="text-[10px] uppercase tracking-[0.12em] text-paper/50">
                    {flavour.note}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <span className="tag border-mango text-mango">In store only</span>
              <p className="text-[11px] text-paper/50">
                Cup sizes and toppings are chosen at the counter.
              </p>
            </div>
          </Reveal>

          <Reveal delay={120} className="order-1 lg:order-2">
            <div className="relative">
              <div className="relative aspect-[5/4] rotate-[-1.5deg] overflow-hidden rounded-[2rem] border-2 border-paper/20 md:rounded-[2.5rem]">
                <Image
                  src="/images/froyo-hero.webp"
                  alt="Frozen yoghurt topped with fresh fruit and colourful sprinkles"
                  fill
                  sizes="(max-width: 1024px) 92vw, 52vw"
                  className="object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -right-3 rotate-[5deg] rounded-2xl border-2 border-ink bg-mango px-5 py-4 text-ink shadow-[5px_5px_0_#12160e] md:right-6">
                <p className="font-display text-2xl font-extrabold leading-none">
                  Rotating
                </p>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em]">
                  flavour board
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-16 md:py-24">
        <div className="container-x">
          <Reveal>
            <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
              <div>
                <p className="eyebrow text-flame">Takeaway, sorted</p>
                <h2 className="display-lg mt-4 max-w-[12ch]">
                  Three steps to a better lunch.
                </h2>
                <p className="mt-4 max-w-[38ch] text-sm leading-relaxed text-muted">
                  Order ahead for pickup. We cook fresh, you collect at the
                  counter, and the only queue you join is the one for froyo.
                </p>
                <Link href="/menu" className="btn btn-primary mt-6">
                  Start an order <ArrowRight />
                </Link>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  {
                    n: "01",
                    title: "Build your bag",
                    copy: "Pick your burgers, sides and drinks. Customise without the guesswork.",
                  },
                  {
                    n: "02",
                    title: "Choose a time",
                    copy: "Select a 15-minute pickup slot. We confirm it with the kitchen.",
                  },
                  {
                    n: "03",
                    title: "Collect & pay",
                    copy: "Pay at the counter when you arrive. No online payment, no booking fee.",
                  },
                ].map((step) => (
                  <div
                    key={step.n}
                    className="group relative overflow-hidden rounded-2xl border border-line bg-paper p-5 transition hover:border-ink"
                  >
                    <span className="font-display text-5xl font-extrabold leading-none tracking-[-0.06em] text-line transition group-hover:text-mango">
                      {step.n}
                    </span>
                    <h3 className="mt-8 font-display text-lg font-extrabold uppercase leading-tight tracking-[-0.03em]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-[12px] leading-relaxed text-muted">
                      {step.copy}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* REVIEWS */}
      <section className="border-y border-line bg-paper py-16 md:py-24">
        <div className="container-x">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="eyebrow flex items-center gap-2 text-flame">
                  <Star className="size-3.5" /> Word on the street
                </p>
                <h2 className="display-xl mt-4">
                  Loved by
                  <br />
                  <span className="serif normal-case">the locals.</span>
                </h2>
              </div>
              <div className="flex items-center gap-4 rounded-2xl border border-line bg-cream px-5 py-4">
                <p className="font-display text-5xl font-extrabold leading-none">
                  {BUSINESS.rating.value}
                </p>
                <div>
                  <div className="flex gap-0.5 text-flame">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star key={index} />
                    ))}
                  </div>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                    {BUSINESS.rating.count} Google reviews
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <ReviewCards reviews={reviews} />
          </div>
          <p className="mt-4 text-[10px] text-muted">
            Review snapshot {BUSINESS.rating.snapshot}. Ratings can change — see
            Google for the latest.
          </p>
        </div>
      </section>

      {/* VISIT */}
      <section id="visit" className="scroll-mt-24 py-16 md:py-24">
        <div className="container-x">
          <Reveal>
            <div className="grid overflow-hidden rounded-[2rem] border border-line bg-paper lg:grid-cols-[1fr_1.1fr]">
              <div className="p-7 md:p-10">
                <p className="eyebrow text-flame">Munro Street, Babinda</p>
                <h2 className="display-lg mt-4">
                  Find the
                  <br />
                  <span className="serif normal-case text-leaf">
                    yellow shop.
                  </span>
                </h2>
                <p className="mt-4 max-w-[36ch] text-sm leading-relaxed text-muted">
                  Right in the middle of town, a short stroll from the Babinda
                  Boulders turn-off. Look for the burgers, the froyo and the
                  friendliest counter in FNQ.
                </p>

                <div className="mt-7 space-y-3">
                  <a
                    href={BUSINESS.maps.directions}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center justify-between gap-4 rounded-xl border border-line px-4 py-3 transition hover:border-ink"
                  >
                    <span className="flex items-center gap-3">
                      <MapPin className="text-flame" />
                      <span className="text-sm font-bold">
                        {BUSINESS.address.display}
                      </span>
                    </span>
                    <ArrowUpRight className="text-muted transition group-hover:text-ink" />
                  </a>
                  <a
                    href={BUSINESS.phone.href}
                    className="group flex items-center justify-between gap-4 rounded-xl border border-line px-4 py-3 transition hover:border-ink"
                  >
                    <span className="flex items-center gap-3">
                      <Phone className="text-flame" />
                      <span className="text-sm font-bold">
                        {BUSINESS.phone.display}
                      </span>
                    </span>
                    <ArrowUpRight className="text-muted transition group-hover:text-ink" />
                  </a>
                </div>

                <div className="mt-7">
                  <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">
                    <Clock className="size-3.5" /> Open 7 days
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
                    {BUSINESS.hours.map((day) => (
                      <div key={day.day} className="flex justify-between gap-2">
                        <span className="text-muted">{day.short}</span>
                        <span className="font-bold tabular-nums">
                          {formatOpeningHours(day.open, day.close)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-7 flex items-center gap-2 rounded-xl bg-lime/40 px-4 py-3 text-[11px] leading-relaxed text-ink/70">
                  <Leaf className="shrink-0 text-leaf" />
                  Locals get 15% off with ID. Public holidays carry a 15%
                  surcharge.
                </div>
              </div>

              <div className="relative min-h-[340px] bg-line lg:min-h-full">
                <iframe
                  title="Map showing Babinda Burgers & Froyo at 103 Munro Street, Babinda"
                  src={BUSINESS.maps.embed}
                  className="absolute inset-0 size-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="pb-16 md:pb-24">
        <div className="container-x">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-flame px-6 py-14 text-paper md:rounded-[2.75rem] md:px-14 md:py-20">
              <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-mango/30 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-24 left-10 size-64 rounded-full bg-blush/30 blur-3xl" />
              <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
                <div>
                  <p className="eyebrow text-paper/70">Pickup · 7 days</p>
                  <h2 className="display-xl mt-3 max-w-[13ch] text-paper">
                    Hungry yet ?
                  </h2>
                  <p className="mt-4 max-w-[40ch] text-sm leading-relaxed text-paper/80">
                    Build your bag, choose a pickup time and let the kitchen do
                    the rest. No payment online, no waiting in line.
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row md:flex-col lg:flex-row">
                  <Link
                    href="/menu"
                    className="btn bg-paper text-ink hover:bg-ink hover:text-paper"
                  >
                    Order pickup <ArrowRight />
                  </Link>
                  <a
                    href={BUSINESS.phone.href}
                    className="btn border border-paper/40 text-paper hover:bg-paper hover:text-ink"
                  >
                    Call the shop
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
