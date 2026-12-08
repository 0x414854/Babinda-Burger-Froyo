import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ArrowRight, Plus } from "@/components/icons";
import { MENU_CATEGORIES, MENU_BY_ID } from "@/data/menu";
import { isAdminAuthenticated } from "@/lib/auth";
import { MENU_AVAILABILITY_LABELS } from "@/lib/menu-settings";
import { getMenuEntries } from "@/lib/menu-store";
import { formatAUD } from "@/lib/money";
import { DeleteMenuButton } from "@/components/admin/delete-menu-button";

export const metadata: Metadata = { title: "Manage menu" };

export default async function AdminMenuPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const entries = await getMenuEntries();

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-flame">Kitchen admin</p>
          <h1 className="display-lg mt-2">Menu.</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Update prices, descriptions and availability. Saved changes apply to the
            public menu and new pickup orders.
          </p>
        </div>
        <Link href="/admin/menu/new" className="btn btn-primary"><Plus /> Add item</Link>
      </div>

      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Menu categories">
        {MENU_CATEGORIES.map((category) => (
          <a key={category.id} href={`#${category.id}`} className="rounded-full border border-line bg-paper px-3 py-2 text-xs font-bold transition hover:border-ink">
            {category.shortName}
          </a>
        ))}
      </nav>

      <div className="mt-8 grid gap-6 lg:grid-cols-2 lg:items-start">
        {MENU_CATEGORIES.map((category) => {
          const items = entries.filter((entry) => entry.category === category.id);
          return (
            <section key={category.id} id={category.id} className="scroll-mt-6 overflow-hidden rounded-2xl border border-line bg-paper">
              <h2 className="border-b border-line bg-cream/60 px-4 py-3 font-display text-xl font-extrabold uppercase tracking-tight">
                {category.name}
              </h2>
              {items.length === 0 ? <p className="p-4 text-sm text-muted">No items in this category.</p> : (
                <ul className="divide-y divide-line">
                  {items.map((item) => (
                    <li key={item.id}>
                      <div className="flex items-center gap-2 px-4 py-3 transition hover:bg-cream/60">
                        <Link href={`/admin/menu/${item.id}`} className="group flex min-w-0 flex-1 items-center gap-3">
                        <div className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-line bg-cream">
                          <Image
                            src={item.image ?? MENU_BY_ID.get(item.id)?.image ?? "/images/menu/photo-placeholder.webp"}
                            alt=""
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="break-words text-sm font-extrabold group-hover:underline">{item.name}</p>
                          <p className={`mt-0.5 text-xs font-bold ${item.availability === "online" ? "text-leaf" : "text-muted"}`}>
                            {MENU_AVAILABILITY_LABELS[item.availability]}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-bold">{item.priceCents === null ? "—" : formatAUD(item.priceCents)}</span>
                        <ArrowRight className="size-4 shrink-0" />
                        </Link>
                        <DeleteMenuButton id={item.id} name={item.name} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
