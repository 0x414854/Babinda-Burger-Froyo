"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import {
  MENU_CATEGORIES,
  formatMenuPrice,
  type MenuCategoryId,
  type MenuProduct,
} from "@/data/menu";
import { BUSINESS } from "@/data/business";
import { useCart } from "@/components/cart/cart-provider";
import { ProductModal } from "@/components/menu/product-modal";
import { ArrowRight, Check, Phone, Plus, Search, Star } from "@/components/icons";

type Filter = "all" | MenuCategoryId;

export function MenuBrowser() {
  const { addItem, menu, menuById } = useCart();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeProduct = activeId ? menuById.get(activeId) : undefined;
  const [addedId, setAddedId] = useState<string | null>(null);

  const categories = useMemo(
    () =>
      MENU_CATEGORIES.map((category) => ({
        ...category,
        products: menu.filter(
          (product) =>
            product.category === category.id &&
            (!query.trim() ||
              `${product.name} ${product.description} ${(product.tags ?? []).join(" ")}`
                .toLowerCase()
                .includes(query.trim().toLowerCase())),
        ),
      })).filter((category) => category.products.length > 0),
    [menu, query],
  );

  const visibleCategories = useMemo(
    () =>
      filter === "all"
        ? categories
        : categories.filter((category) => category.id === filter),
    [categories, filter],
  );

  useEffect(() => {
    const openFromHash = () => {
      const id = window.location.hash.slice(1);
      if (!id) return;
      setActiveId(id);
      const node = document.getElementById(id);
      if (node) {
        window.setTimeout(
          () => node.scrollIntoView({ behavior: "smooth", block: "center" }),
          250,
        );
      }
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

  function quickAdd(product: MenuProduct) {
    addItem({ productId: product.id, quantity: 1, selections: [] });
    setAddedId(product.id);
    window.setTimeout(() => setAddedId((current) => (current === product.id ? null : current)), 1500);
  }

  const totalResults = visibleCategories.reduce(
    (sum, category) => sum + category.products.length,
    0,
  );

  return (
    <>
      <div className="sticky top-[73px] z-30 border-y border-line bg-cream/95 backdrop-blur-xl">
        <div className="container-x flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="hide-native-scrollbar flex gap-2 overflow-x-auto pb-1 lg:pb-0">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`shrink-0 rounded-full border px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.1em] transition ${
                filter === "all"
                  ? "border-ink bg-ink text-paper"
                  : "border-line bg-paper text-ink hover:border-ink"
              }`}
            >
              Everything
            </button>
            {MENU_CATEGORIES.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setFilter(category.id)}
                className={`shrink-0 rounded-full border px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.1em] transition ${
                  filter === category.id
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-paper text-ink hover:border-ink"
                }`}
              >
                {category.shortName}
              </button>
            ))}
          </div>

          <label className="relative flex items-center lg:w-64">
            <Search className="pointer-events-none absolute left-3.5 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search the menu…"
              className="field !py-2.5 !pl-10 text-sm"
              aria-label="Search the menu"
            />
          </label>
        </div>
      </div>

      <div className="container-x pb-20 pt-8 md:pt-12">
        {totalResults === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-paper px-6 py-16 text-center">
            <p className="font-display text-2xl font-extrabold uppercase">
              {query ? `No matches for “${query}”.` : "No items in this category."}
            </p>
            <p className="mt-2 text-sm text-muted">
              Try “burger”, “chips”, “froyo” or clear the search.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setFilter("all");
              }}
              className="btn btn-outline mt-6"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="space-y-14 md:space-y-20">
            {visibleCategories.map((category) => (
              <section key={category.id} id={`cat-${category.id}`} className="scroll-mt-40">
                <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
                  <div>
                    <p className="eyebrow text-flame">
                      {String(MENU_CATEGORIES.findIndex((entry) => entry.id === category.id) + 1).padStart(2, "0")} /{" "}
                      {category.products.length} items
                    </p>
                    <h2 className="display-lg mt-2">{category.name}</h2>
                  </div>
                  <p className="max-w-[38ch] text-xs leading-relaxed text-muted">
                    {category.description}
                  </p>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  {category.products.map((product) => {
                    const customisable = Boolean(
                      product.optionGroups && product.optionGroups.length > 0,
                    );
                    const justAdded = addedId === product.id;
                    return (
                      <article
                        key={product.id}
                        id={product.id}
                        className="group scroll-mt-40 overflow-hidden rounded-2xl border border-line bg-paper transition hover:border-ink/30"
                      >
                        <div className="flex h-full flex-col sm:flex-row">
                          <div className="relative h-44 shrink-0 overflow-hidden bg-line sm:h-auto sm:w-40 md:w-44">
                            <Image
                              src={product.image}
                              alt={product.imageAlt}
                              fill
                              sizes="(max-width: 640px) 100vw, 176px"
                              className="object-cover transition duration-700 group-hover:scale-[1.05]"
                            />
                            {product.badge ? (
                              <span className="sticker absolute left-2 top-2 rotate-[-3deg] px-2.5 py-1 text-[8px]">
                                {product.badge}
                              </span>
                            ) : null}
                          </div>

                          <div className="flex min-w-0 flex-1 flex-col p-4">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <h3 className="font-display text-lg font-extrabold leading-tight tracking-[-0.03em]">
                                  {product.name}
                                </h3>
                                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                  {(product.tags ?? []).slice(0, 2).map((tag) => (
                                    <span
                                      key={tag}
                                      className="rounded-full bg-cream px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-muted"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                  {product.dietary?.map((diet) => (
                                    <span
                                      key={diet}
                                      className="rounded-full bg-leaf/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-leaf"
                                    >
                                      {diet}
                                    </span>
                                  ))}
                                </div>
                              </div>
                              <p className="shrink-0 font-display text-base font-extrabold">
                                {formatMenuPrice(product)}
                              </p>
                            </div>

                            <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-muted">
                              {product.description}
                            </p>

                            <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                              {product.orderable ? (
                                <>
                                  <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted">
                                    {customisable ? "Make it yours" : "Ready to add"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      customisable ? setActiveId(product.id) : quickAdd(product)
                                    }
                                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[0.08em] transition ${
                                      justAdded
                                        ? "border-leaf bg-leaf text-paper"
                                        : "border-ink bg-ink text-paper hover:bg-flame"
                                    }`}
                                  >
                                    {justAdded ? (
                                      <>
                                        Added <Check className="size-3.5" />
                                      </>
                                    ) : customisable ? (
                                      <>
                                        Customise <ArrowRight className="size-3.5" />
                                      </>
                                    ) : (
                                      <>
                                        Add <Plus className="size-3.5" />
                                      </>
                                    )}
                                  </button>
                                </>
                              ) : product.soldOut ? (
                                <span className="rounded-full bg-blush/45 px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[0.08em] text-flame">
                                  Sold out
                                </span>
                              ) : (
                                <>
                                  <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted">
                                    In store / ask us
                                  </span>
                                  <a
                                    href={BUSINESS.phone.href}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[0.08em] text-ink transition hover:border-ink"
                                  >
                                    <Phone className="size-3.5" /> Call
                                  </a>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}

        <div className="mt-16 flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-paper p-6 md:flex-row md:items-center">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-mango">
              <Star className="text-ink" />
            </span>
            <div>
              <p className="font-display text-lg font-extrabold uppercase leading-none">
                Allergies or dietary needs?
              </p>
              <p className="mt-1.5 max-w-[60ch] text-xs leading-relaxed text-muted">
                Tell us in the notes at checkout, or call the shop before ordering.
                Our kitchen handles gluten, dairy, egg, soy and nuts.
              </p>
            </div>
          </div>
          <a href={BUSINESS.phone.href} className="btn btn-outline shrink-0">
            Call {BUSINESS.phone.local}
          </a>
        </div>
      </div>

      {activeProduct?.orderable ? (
        <ProductModal
          key={activeProduct.id}
          product={activeProduct}
          onClose={() => setActiveId(null)}
        />
      ) : null}
    </>
  );
}
