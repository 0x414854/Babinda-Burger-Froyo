import type { Metadata } from "next";
import Link from "next/link";
import { BUSINESS } from "@/data/business";
import { ArrowRight } from "@/components/icons";

export const metadata: Metadata = {
  title: "Terms",
  description:
    "Terms for online takeaway pickup orders at Babinda Burgers & Froyo, including pricing, availability, allergens and cancellation.",
};

const sections = [
  {
    title: "About these terms",
    body: [
      `These terms apply when you place a takeaway pickup order with ${BUSINESS.name} through this website. By placing an order you agree to them.`,
      "The website is operated for the restaurant at 103 Munro Street, Babinda QLD 4861. You can contact us using the details at the bottom of this page.",
    ],
  },
  {
    title: "Orders and confirmation",
    body: [
      "Submitting an order is a request to purchase, not an automatic acceptance. Your order is confirmed only when the restaurant updates its status to confirmed and sends you an email.",
      "We may decline or cancel an order if an item is unavailable, if we cannot staff the pickup time, if the details appear fraudulent, or if there is an error in the order or price.",
      "If we cancel an order, we will contact you using the details provided. No payment has been taken online, so there is nothing to refund.",
    ],
  },
  {
    title: "Pickup and payment",
    body: [
      "Orders are for pickup only. Delivery and reservations are not offered through this website.",
      "Please collect your order close to the selected pickup time. Food quality is best when collected promptly. If you are running late, call us so the kitchen can adjust.",
      "Payment is made in store at the counter when you collect. Prices are in Australian dollars and include GST where applicable. We accept the payment methods available at the counter.",
    ],
  },
  {
    title: "Pricing and availability",
    body: [
      "Menu prices, descriptions and availability can change without notice. The price shown when you place an order is the price sent to the restaurant, but we may correct an obvious error before accepting the order.",
      "A 15% surcharge applies on public holidays. The 15% locals discount advertised in store requires valid local ID and may not apply to every item; ask in store.",
      "Only items currently marked available online can be ordered for pickup. Prices and availability for in-store items are confirmed at the counter.",
    ],
  },
  {
    title: "Allergens and special requests",
    body: [
      "Our kitchen handles gluten, dairy, egg, soy, nuts, sesame and other allergens. We cannot guarantee that any item is completely free from traces.",
      "Tell us about allergies in the order notes and call us before ordering if the allergy is severe. Special requests are handled where practical but cannot be guaranteed.",
      "Menus may use seasonal or substituted ingredients when suppliers are affected.",
    ],
  },
  {
    title: "Cancellations and changes",
    body: [
      "Because food is cooked to order, changes and cancellations are best made as early as possible by calling the shop. Once cooking has started we may not be able to cancel an item.",
      "If you do not collect your order, we may mark it as completed or cancelled. Repeated no-shows may lead to online ordering being restricted.",
    ],
  },
  {
    title: "Website use and liability",
    body: [
      "Please use the website lawfully and do not attempt to disrupt it, scrape it at scale or submit fraudulent orders.",
      "To the extent permitted by law, we are not liable for indirect or consequential loss arising from use of the website. Nothing in these terms excludes rights you have under the Australian Consumer Law.",
      "If a service we provide is not delivered with due care and skill, you may be entitled to a remedy under the Australian Consumer Law.",
    ],
  },
  {
    title: "Privacy and governing law",
    body: [
      "Our privacy policy explains how we handle your personal information.",
      "These terms are governed by the laws of Queensland, Australia. If we need to resolve a dispute, the courts of Queensland will have jurisdiction.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="bg-cream">
      <section className="border-b border-line bg-paper">
        <div className="container-x py-12 md:py-16">
          <p className="eyebrow text-flame">Legal</p>
          <h1 className="display-xl mt-3">
            Order terms<span className="text-flame">.</span>
          </h1>
          <p className="mt-4 max-w-[60ch] text-sm leading-relaxed text-muted">
            The simple rules for ordering takeaway pickup from Babinda Burgers &amp;
            Froyo. Last updated 6 December 2026.
          </p>
        </div>
      </section>

      <div className="container-x grid gap-8 py-10 md:py-14 lg:grid-cols-[0.35fr_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-line bg-paper p-5">
            <p className="eyebrow text-muted">Need to change an order?</p>
            <p className="mt-2 text-sm leading-relaxed">
              Call the shop as early as possible on{" "}
              <a href={BUSINESS.phone.href} className="font-bold text-leaf underline underline-offset-4">
                {BUSINESS.phone.display}
              </a>
              .
            </p>
            <Link href="/privacy" className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-flame">
              Read the privacy policy <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </aside>

        <div className="space-y-8">
          {sections.map((section, index) => (
            <section key={section.title} id={`section-${index + 1}`}>
              <div className="flex items-baseline gap-3">
                <span className="font-display text-sm font-extrabold text-flame">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h2 className="font-display text-2xl font-extrabold uppercase tracking-[-0.04em]">
                  {section.title}
                </h2>
              </div>
              <div className="mt-3 space-y-3 border-l border-line pl-4 md:pl-6">
                {section.body.map((paragraph) => (
                  <p key={paragraph} className="max-w-[72ch] text-sm leading-relaxed text-ink/70">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}

          <div className="rounded-2xl border border-line bg-paper p-5">
            <p className="eyebrow text-muted">Contact</p>
            <p className="mt-2 text-sm leading-relaxed">
              {BUSINESS.name}
              <br />
              {BUSINESS.address.display}
              <br />
              {BUSINESS.phone.display} · {BUSINESS.email}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
