"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import type { MenuProduct } from "@/data/menu";
import { formatAUD } from "@/lib/money";
import type { CartSelection } from "@/lib/order";
import { useCart } from "@/components/cart/cart-provider";
import { Check, Minus, Plus, X } from "@/components/icons";

export function ProductModal({
  product,
  onClose,
}: {
  product: MenuProduct;
  onClose: () => void;
}) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [selections, setSelections] = useState<CartSelection[]>(() =>
    (product.optionGroups ?? [])
      .filter((group) => group.required && group.type === "single")
      .map((group) => ({
        groupId: group.id,
        optionIds: group.options[0] ? [group.options[0].id] : [],
      })),
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const unitPrice = useMemo(() => {
    let total = product.priceCents;
    for (const selection of selections) {
      const group = product.optionGroups?.find((entry) => entry.id === selection.groupId);
      if (!group) continue;
      for (const optionId of selection.optionIds) {
        const option = group.options.find((entry) => entry.id === optionId);
        if (option) total += option.priceCents;
      }
    }
    return total;
  }, [product, selections]);

  function toggleOption(groupId: string, optionId: string) {
    const group = product.optionGroups?.find((entry) => entry.id === groupId);
    if (!group) return;
    setError("");
    const selected = selections.find((selection) => selection.groupId === groupId)?.optionIds ?? [];
    if (
      group.type === "multi" &&
      !selected.includes(optionId) &&
      selected.length >= (group.maxSelections ?? group.options.length)
    ) {
      setError(`Choose up to ${group.maxSelections ?? group.options.length} options for ${group.name}.`);
      return;
    }
    setSelections((current) => {
      const existing = current.find((selection) => selection.groupId === groupId);
      if (group.type === "single") {
        return [
          ...current.filter((selection) => selection.groupId !== groupId),
          { groupId, optionIds: [optionId] },
        ];
      }
      if (!existing) return [...current, { groupId, optionIds: [optionId] }];
      const hasOption = existing.optionIds.includes(optionId);
      const nextIds = hasOption
        ? existing.optionIds.filter((id) => id !== optionId)
        : [...existing.optionIds, optionId];
      return current
        .map((selection) =>
          selection.groupId === groupId
            ? { ...selection, optionIds: nextIds }
            : selection,
        )
        .filter((selection) => selection.optionIds.length > 0);
    });
  }

  function handleAdd() {
    for (const group of product.optionGroups ?? []) {
      if (!group.required) continue;
      const selection = selections.find((entry) => entry.groupId === group.id);
      if (!selection || selection.optionIds.length === 0) {
        setError(`Please choose ${group.name.toLowerCase()}.`);
        return;
      }
    }
    addItem({
      productId: product.id,
      quantity,
      selections,
      ...(note.trim() ? { note: note.trim() } : {}),
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-ink/55 backdrop-blur-[3px]"
        onClick={onClose}
        aria-label="Close product"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Customise ${product.name}`}
        className="relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[1.75rem] bg-cream shadow-2xl sm:rounded-[1.75rem]"
      >
        <div className="relative h-52 shrink-0 bg-line sm:h-60">
          <Image
            src={product.image}
            alt={product.imageAlt}
            fill
            sizes="(max-width: 640px) 100vw, 640px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full bg-cream/95 text-ink transition hover:bg-paper"
            aria-label="Close product"
          >
            <X />
          </button>
          <div className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-4">
            <div>
              {product.tags?.[0] ? (
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-mango">
                  {product.tags[0]}
                </p>
              ) : null}
              <h2 className="mt-1 font-display text-2xl font-extrabold uppercase leading-none tracking-[-0.04em] text-paper sm:text-3xl">
                {product.name}
              </h2>
            </div>
            <p className="shrink-0 rounded-full bg-mango px-4 py-2 font-display text-lg font-extrabold leading-none text-ink">
              {formatAUD(product.priceCents)}
            </p>
          </div>
        </div>

        <div className="hide-native-scrollbar flex-1 overflow-y-auto px-5 py-5">
          <p className="text-sm leading-relaxed text-muted">{product.description}</p>
          {product.sourceNote ? (
            <p className="mt-2 text-[11px] italic text-muted/80">{product.sourceNote}</p>
          ) : null}

          <div className="mt-6 space-y-6">
            {(product.optionGroups ?? []).map((group) => (
              <fieldset key={group.id}>
                <legend className="flex w-full items-baseline justify-between gap-3">
                  <span className="font-display text-lg font-extrabold leading-none tracking-[-0.02em]">
                    {group.name}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                    {group.required
                      ? "Required"
                      : group.type === "single"
                        ? "Optional"
                        : `Pick up to ${group.maxSelections ?? group.options.length}`}
                  </span>
                </legend>
                {group.description ? (
                  <p className="mt-1 text-[11px] text-muted">{group.description}</p>
                ) : null}
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {group.options.map((option) => {
                    const active = selections
                      .find((selection) => selection.groupId === group.id)
                      ?.optionIds.includes(option.id);
                    return (
                      <label
                        key={option.id}
                        className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                          active
                            ? "border-ink bg-mango/25"
                            : "border-line bg-paper hover:border-ink/40"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className={`flex size-4 items-center justify-center border ${
                              group.type === "single" ? "rounded-full" : "rounded-[4px]"
                            } ${active ? "border-ink bg-ink text-paper" : "border-line"}`}
                          >
                            {active ? <Check className="size-3" /> : null}
                          </span>
                          <span className="font-semibold">{option.name}</span>
                        </span>
                        <span className="flex items-center gap-2">
                          {option.priceCents > 0 ? (
                            <span className="text-xs font-bold text-muted">
                              +{formatAUD(option.priceCents)}
                            </span>
                          ) : null}
                          <input
                            type={group.type === "single" ? "radio" : "checkbox"}
                            name={group.id}
                            checked={Boolean(active)}
                            onChange={() => toggleOption(group.id, option.id)}
                            className="sr-only"
                          />
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}

            <div>
              <label htmlFor="item-note" className="label">
                Anything else? <span className="text-muted">(optional)</span>
              </label>
              <textarea
                id="item-note"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                maxLength={180}
                rows={2}
                placeholder="Extra napkins, sauce on the side, allergy notes…"
                className="field resize-none"
              />
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-line bg-paper px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
          {error ? (
            <p className="mb-3 rounded-lg bg-flame/10 px-3 py-2 text-xs font-semibold text-flame">
              {error}
            </p>
          ) : null}
          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-full border border-line bg-cream">
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                className="flex size-11 items-center justify-center rounded-full transition hover:bg-paper disabled:opacity-30"
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                <Minus />
              </button>
              <span className="w-8 text-center text-sm font-extrabold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.min(20, value + 1))}
                className="flex size-11 items-center justify-center rounded-full transition hover:bg-paper"
                aria-label="Increase quantity"
              >
                <Plus />
              </button>
            </div>
            <button type="button" onClick={handleAdd} className="btn btn-primary flex-1">
              Add to bag · {formatAUD(unitPrice * quantity)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
