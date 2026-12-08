"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { MENU_CATEGORIES } from "@/data/menu";
import { MENU_AVAILABILITIES, MENU_AVAILABILITY_LABELS, menuSettingsSchema, type MenuEntry } from "@/lib/menu-settings";

const PHOTO_PLACEHOLDER = "/images/menu/photo-placeholder.webp";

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
