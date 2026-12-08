"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { MENU_CATEGORIES, type MenuOptionGroup } from "@/data/menu";
import { MENU_AVAILABILITIES, MENU_AVAILABILITY_LABELS, menuSettingsSchema, type MenuEntry } from "@/lib/menu-settings";

const PHOTO_PLACEHOLDER = "/images/menu/photo-placeholder.webp";

function makeOptionId(name: string) {
  const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${slug || "option"}-${crypto.randomUUID().slice(0, 8)}`;
}

function priceToCents(value: string) {
  const price = value.trim().replace(",", ".");
  if (!price) return 0;
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(price)) return null;
  return Math.round(Number(price) * 100);
}

export function MenuEditor({
  entry,
  itemId,
  previewImage,
  previewImageAlt,
}: {
  entry?: MenuEntry;
  itemId: string;
  previewImage?: string;
  previewImageAlt?: string;
}) {
  const router = useRouter();
  const draftId = useRef(itemId);
  const [revision, setRevision] = useState(entry?.revision ?? null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [image, setImage] = useState(entry?.image ?? null);
  const [usePlaceholder, setUsePlaceholder] = useState(
    (entry?.image ?? previewImage) === PHOTO_PLACEHOLDER,
  );
  const [imageAlt, setImageAlt] = useState(entry?.imageAlt || previewImageAlt || "");
  const [uploading, setUploading] = useState(false);
  const [optionGroups, setOptionGroups] = useState<MenuOptionGroup[]>(entry?.optionGroups ?? []);

  function updateOptionGroup(index: number, update: (group: MenuOptionGroup) => MenuOptionGroup) {
    setOptionGroups((groups) => groups.map((group, groupIndex) => groupIndex === index ? update(group) : group));
    setSaved(false);
  }

  function addOptionGroup() {
    setOptionGroups((groups) => [
      ...groups,
      { id: makeOptionId("choice"), name: "", type: "single", required: false, options: [] },
    ]);
    setSaved(false);
  }

  async function uploadPhoto(file: File) {
    setError("");
    setSaved(false);
    setUploading(true);
    try {
      const body = new FormData();
      body.append("photo", file);
      const response = await fetch("/api/admin/menu-images", { method: "POST", body });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        setError(data.error ?? "Could not upload this photo.");
        return;
      }
      setImage(data.url);
      setUsePlaceholder(false);
      if (!imageAlt) setImageAlt(file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaved(false);

    const fields = new FormData(event.currentTarget);
    const price = String(fields.get("price")).trim().replace(",", ".");
    if (price && !/^\d{1,3}(\.\d{1,2})?$/.test(price)) {
      setError("Enter a price in dollars, for example 19.50.");
      return;
    }

    const settings = menuSettingsSchema.safeParse({
      name: fields.get("name"),
      description: fields.get("description"),
      category: fields.get("category"),
      priceCents: price ? Math.round(Number(price) * 100) : null,
      availability: fields.get("availability"),
      image: usePlaceholder ? PHOTO_PLACEHOLDER : image,
      imageAlt: fields.get("imageAlt") || imageAlt,
      optionGroups,
    });
    if (!settings.success) {
      setError(settings.error.issues[0].message);
      return;
    }

    if (uploading) {
      setError("Wait for the photo upload to finish before saving.");
      return;
    }
    const id = draftId.current;
    setPending(true);
    try {
      const response = await fetch(`/api/admin/menu/${id}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ settings: settings.data, revision }),
      });
      const data = (await response.json()) as { revision?: string; error?: string };
      if (!response.ok || !data.revision) {
        setError(data.error ?? "Could not save this item.");
        return;
      }
      setRevision(data.revision);
      setSaved(true);
      if (!entry) router.replace(`/admin/menu/${id}`);
      else router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="mt-5 rounded-2xl border border-line bg-paper p-5 sm:p-7" onSubmit={save}>
      <fieldset disabled={pending} className="grid min-w-0 gap-5 sm:grid-cols-2" onChange={() => setSaved(false)}>
        <label className="sm:col-span-2">
          <span className="label">Item name</span>
          <input name="name" className="field" required maxLength={100} defaultValue={entry?.name} />
        </label>
        <label className="sm:col-span-2">
          <span className="label">Description</span>
          <textarea name="description" className="field" rows={4} maxLength={600} defaultValue={entry?.description} />
        </label>
        <label>
          <span className="label">Category</span>
          <select name="category" className="field" defaultValue={entry?.category ?? "smash-burgers"}>
            {MENU_CATEGORIES.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <label>
          <span className="label">Price (AUD)</span>
          <input
            name="price"
            className="field"
            inputMode="decimal"
            placeholder="19.50"
            defaultValue={entry?.priceCents == null ? "" : (entry.priceCents / 100).toFixed(2)}
          />
        </label>
        <div className="sm:col-span-2">
          <label htmlFor="menu-availability" className="label">Availability</label>
          <select id="menu-availability" name="availability" className="field" defaultValue={entry?.availability ?? "hidden"} aria-describedby="menu-availability-help">
            {MENU_AVAILABILITIES.map((value) => <option key={value} value={value}>{MENU_AVAILABILITY_LABELS[value]}</option>)}
          </select>
          <span id="menu-availability-help" className="mt-2 block text-xs leading-relaxed text-muted">
            Sold-out and in-store items stay visible on the menu but can&apos;t be ordered online.
            Hidden items are removed from the public menu. Online items need a price.
          </span>
        </div>
        <section className="sm:col-span-2" aria-labelledby="custom-options-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="custom-options-heading" className="label">Customer choices</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Add required choices, optional extras or ingredients customers can leave out.
              </p>
            </div>
            <button type="button" className="rounded-full border border-ink px-3 py-2 text-xs font-bold hover:bg-ink hover:text-paper disabled:opacity-50" disabled={optionGroups.length >= 12} onClick={addOptionGroup}>
              Add choice group
            </button>
          </div>
          {optionGroups.length === 0 ? (
            <p className="mt-3 rounded-xl border border-dashed border-line px-4 py-5 text-sm text-muted">
              No custom choices for this item.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {optionGroups.map((group, groupIndex) => (
                <fieldset key={group.id} className="min-w-0 space-y-3 rounded-xl border border-line p-4">
                  <div className="flex items-start justify-between gap-3">
                    <legend className="label">Choice group {groupIndex + 1}</legend>
                    <button
                      type="button"
                      className="text-xs font-bold text-flame hover:underline"
                      onClick={() => {
                        setOptionGroups((groups) => groups.filter((_, index) => index !== groupIndex));
                        setSaved(false);
                      }}
                    >
                      Remove group
                    </button>
                  </div>
                  <label className="block">
                    <span className="label">Group name</span>
                    <input className="field" required maxLength={100} value={group.name} placeholder="Choose a flavour" onChange={(event) => updateOptionGroup(groupIndex, (current) => ({ ...current, name: event.target.value }))} />
                  </label>
                  <label className="block">
                    <span className="label">Description (optional)</span>
                    <input className="field" maxLength={300} value={group.description ?? ""} placeholder="Choose one option" onChange={(event) => updateOptionGroup(groupIndex, (current) => ({ ...current, description: event.target.value }))} />
                  </label>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label>
                      <span className="label">Selection type</span>
                      <select className="field" value={group.type} onChange={(event) => updateOptionGroup(groupIndex, (current) => ({
                        ...current,
                        type: event.target.value as MenuOptionGroup["type"],
                        maxSelections: event.target.value === "single" ? undefined : current.maxSelections,
                      }))}>
                        <option value="single">Choose one</option>
                        <option value="multi">Choose multiple</option>
                      </select>
                    </label>
                    <label className="flex min-h-[3.25rem] items-center gap-2 self-end rounded-xl border border-line px-3 py-3 text-sm font-semibold">
                      <input type="checkbox" className="size-4 accent-flame" checked={Boolean(group.required)} onChange={(event) => updateOptionGroup(groupIndex, (current) => ({ ...current, required: event.target.checked }))} />
                      Customer must choose
                    </label>
                  </div>
                  {group.type === "multi" ? (
                    <label className="block max-w-xs">
                      <span className="label">Maximum choices (optional)</span>
                      <input className="field" type="number" min={1} max={Math.max(group.options.length, 1)} value={group.maxSelections ?? ""} placeholder={String(group.options.length || 1)} onChange={(event) => updateOptionGroup(groupIndex, (current) => ({
                        ...current,
                        maxSelections: event.target.value ? Number(event.target.value) : undefined,
                      }))} />
                    </label>
                  ) : null}
                  <div className="space-y-2">
                    <p className="label">Options and extra prices (AUD)</p>
                    {group.options.map((option, optionIndex) => (
                      <div key={option.id} className="grid items-end gap-2 sm:grid-cols-[1fr_9rem_auto]">
                        <label>
                          <span className="sr-only">Option name</span>
                          <input className="field" required maxLength={100} value={option.name} placeholder="Option name" onChange={(event) => updateOptionGroup(groupIndex, (current) => ({
                            ...current,
                            options: current.options.map((item, index) => index === optionIndex ? { ...item, name: event.target.value } : item),
                          }))} />
                        </label>
                        <label>
                          <span className="sr-only">Extra price in dollars</span>
                          <input className="field" inputMode="decimal" value={(option.priceCents / 100).toFixed(2)} aria-label={`Extra price for ${option.name || "option"} in AUD`} onChange={(event) => {
                            const cents = priceToCents(event.target.value);
                            if (cents === null) return;
                            updateOptionGroup(groupIndex, (current) => ({
                              ...current,
                              options: current.options.map((item, index) => index === optionIndex ? { ...item, priceCents: cents } : item),
                            }));
                          }} />
                        </label>
                        <button
                          type="button"
                          className="rounded-full border border-line px-3 py-2.5 text-xs font-bold text-flame hover:border-flame"
                          aria-label={`Remove ${option.name || "option"}`}
                          onClick={() => updateOptionGroup(groupIndex, (current) => ({
                            ...current,
                            options: current.options.filter((_, index) => index !== optionIndex),
                            maxSelections: current.maxSelections === current.options.length ? undefined : current.maxSelections,
                          }))}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      className="rounded-full border border-line px-3 py-2 text-xs font-bold hover:border-ink"
                      disabled={group.options.length >= 20}
                      onClick={() => updateOptionGroup(groupIndex, (current) => ({
                        ...current,
                        options: [...current.options, { id: makeOptionId("option"), name: "", priceCents: 0 }],
                        maxSelections: current.maxSelections === current.options.length ? undefined : current.maxSelections,
                      }))}
                    >
                      Add option
                    </button>
                  </div>
                </fieldset>
              ))}
            </div>
          )}
        </section>
        <div className="sm:col-span-2">
          <span className="label">Dish photo</span>
          <div className="mt-2 grid gap-4 sm:grid-cols-[9rem_1fr] sm:items-start">
            <div className="relative aspect-square overflow-hidden rounded-xl border border-line bg-cream">
              {usePlaceholder || image || previewImage ? (
                <Image src={usePlaceholder ? PHOTO_PLACEHOLDER : image ?? previewImage ?? ""} alt={imageAlt || "Dish preview"} fill sizes="144px" className="object-cover" />
              ) : (
                <span className="flex h-full items-center justify-center px-3 text-center text-xs text-muted">No photo yet</span>
              )}
            </div>
            <div className="space-y-3">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="field file:mr-3 file:rounded-full file:border-0 file:bg-ink file:px-3 file:py-2 file:text-xs file:font-bold file:text-paper"
                disabled={pending || uploading}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (file) void uploadPhoto(file);
                }}
              />
              <label className="flex items-start gap-3 rounded-xl border border-line bg-cream px-3 py-3 text-sm text-ink">
                <input
                  type="checkbox"
                  className="mt-0.5 size-4 accent-flame"
                  checked={usePlaceholder}
                  onChange={(event) => {
                    setUsePlaceholder(event.target.checked);
                    setSaved(false);
                  }}
                />
                <span>
                  <span className="block font-bold">No photo yet — use placeholder</span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted">
                    Displays the “coming soon” image until a dedicated photo is uploaded.
                  </span>
                </span>
              </label>
              {image ? (
                <button
                  type="button"
                  className="rounded-full border border-line px-3 py-2 text-xs font-bold text-muted transition hover:border-flame hover:text-flame"
                  disabled={uploading}
                  onClick={() => {
                    setImage(null);
                    setUsePlaceholder(false);
                    setImageAlt(previewImageAlt || "");
                    setSaved(false);
                  }}
                >
                  Use the original photo
                </button>
              ) : null}
              <label className="block">
                <span className="label">Photo description</span>
                <input
                  name="imageAlt"
                  className="field"
                  maxLength={160}
                  value={imageAlt}
                  onChange={(event) => setImageAlt(event.target.value)}
                  placeholder="Burger with chips"
                />
              </label>
              <p className="text-xs leading-relaxed text-muted">
                JPG, PNG, WebP or AVIF, maximum 10 MB. The photo is converted to WebP automatically.
                {uploading ? " Uploading…" : ""}
              </p>
            </div>
          </div>
        </div>
      </fieldset>
      {error ? <p role="alert" className="mt-4 text-sm font-semibold text-flame">{error}</p> : null}
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending || uploading} className="btn btn-primary disabled:opacity-50">
          {uploading ? "Uploading photo…" : pending ? "Saving…" : "Save item"}
        </button>
        {saved ? <p role="status" className="text-sm font-bold text-leaf">Menu item saved.</p> : null}
      </div>
    </form>
  );
}
