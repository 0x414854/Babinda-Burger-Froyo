import type { Metadata } from "next";
import Link from "next/link";
import { BUSINESS } from "@/data/business";
import { ArrowRight } from "@/components/icons";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "How Babinda Burgers & Froyo collects, uses and protects the information you share when placing a pickup order.",
};

const sections = [
  {
    title: "What we collect",
    body: [
      "When you place a pickup order we collect your name, phone number, email address, order contents, pickup time and any notes you choose to add.",
      "We also receive basic technical information from our hosting and security providers, such as your IP address, browser type and request time, to keep the site working and prevent abuse.",
      "We do not collect or store card details because we do not take online payments. Payment happens in store.",
    ],
  },
  {
    title: "Why we use it",
    body: [
      "To prepare your order, confirm your pickup time, contact you if there is a problem, and email you order updates and a receipt.",
      "To keep records of orders for accounting, stock and customer service purposes.",
      "To protect the ordering system against spam, fraud and abuse.",
    ],
  },
  {
    title: "Who we share it with",
    body: [
      "We use service providers to run the site and send email. Orders are stored with Supabase and transactional emails are delivered through Resend. These providers process data on our behalf.",
      "We may disclose information if required by law, or to protect the safety and rights of our customers, staff or business.",
      "We do not sell your personal information.",
    ],
  },
  {
    title: "How long we keep it",
    body: [
      "Order records are kept for as long as needed to run the business, meet tax and accounting obligations and handle disputes. Email logs are kept for a shorter period.",
      "You can ask us to delete information we are not legally required to keep.",
    ],
  },
  {
    title: "Cookies and local storage",
    body: [
      "The site uses your browser's local storage to remember your cart between pages. It is not used for advertising.",
      "Staff sessions use a secure, HTTP-only cookie so the admin area stays signed in. Customers do not need an account.",
    ],
  },
  {
    title: "Access, correction and complaints",
    body: [
      `Contact us at ${BUSINESS.email} or ${BUSINESS.phone.display} to ask for access to, or correction of, your information, or to make a privacy complaint. We will respond within a reasonable time.`,
      "If you are not satisfied with our response, you can contact the Office of the Australian Information Commissioner (OAIC).",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="bg-cream">
      <section className="border-b border-line bg-paper">
        <div className="container-x py-12 md:py-16">
          <p className="eyebrow text-flame">Legal</p>
          <h1 className="display-xl mt-3">
            Privacy<span className="text-flame">.</span>
          </h1>
          <p className="mt-4 max-w-[60ch] text-sm leading-relaxed text-muted">
            Plain-English information about what we collect when you order pickup,
            why we need it and how to get in touch. Last updated 6 December 2026.
          </p>
        </div>
      </section>

      <div className="container-x grid gap-8 py-10 md:py-14 lg:grid-cols-[0.35fr_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-line bg-paper p-5">
            <p className="eyebrow text-muted">Questions?</p>
            <p className="mt-2 text-sm leading-relaxed">
              Email{" "}
              <a href={`mailto:${BUSINESS.email}`} className="font-bold text-leaf underline underline-offset-4">
                {BUSINESS.email}
              </a>{" "}
              or call{" "}
              <a href={BUSINESS.phone.href} className="font-bold text-leaf underline underline-offset-4">
                {BUSINESS.phone.display}
              </a>
              .
            </p>
            <Link href="/terms" className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-flame">
              Read the terms <ArrowRight className="size-3.5" />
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

          <div className="rounded-2xl border border-line bg-paper p-5 text-xs leading-relaxed text-muted">
            This policy is a general summary of how we handle personal information. It
            does not replace the Australian Privacy Principles where they apply, and it
            is not legal advice. We may update it as our services change.
          </div>
        </div>
      </div>
    </div>
  );
}
