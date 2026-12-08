import { promises as fs } from "node:fs";
import path from "node:path";
import { cache } from "react";
import { MENU, MENU_BY_ID, type MenuProduct } from "@/data/menu";
import { ORDER_DATA_DIR } from "@/lib/order-data-directory";
import { menuSettingsSchema, type MenuEntry, type MenuSettings } from "@/lib/menu-settings";
import { getSupabaseAdmin } from "@/lib/supabase";

const MENU_FILE = path.join(ORDER_DATA_DIR, "menu.json");
let menuWrites: Promise<unknown> = Promise.resolve();

type MenuEdit = { id: string; revision: string; settings: MenuSettings; deleted?: boolean };

async function readLocalMenu(): Promise<MenuEdit[]> {
  try {
    const edits = JSON.parse(await fs.readFile(MENU_FILE, "utf8"));
    if (!Array.isArray(edits)) throw new Error("Invalid local menu store.");
    return edits;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function readMenuEdits(): Promise<MenuEdit[]> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return readLocalMenu();

  const edits: MenuEdit[] = [];
  const pageSize = 500;
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase.from("menu_edits")
      .select("id, revision, settings, deleted").order("id").range(offset, offset + pageSize - 1);
    if (error) throw new Error(`Could not load the menu: ${error.message}`);
    edits.push(...data);
    if (data.length < pageSize) return edits;
  }
}

export const getMenuEntries = cache(async (): Promise<MenuEntry[]> => {
  const entries = new Map<string, MenuEntry>(MENU.map((product) => [product.id, {
    id: product.id,
    revision: null,
    name: product.name,
    description: product.description,
    category: product.category,
    priceCents: product.priceCents || null,
    availability: product.orderable ? "online" : "in_store",
    image: null,
    imageAlt: product.imageAlt,
    optionGroups: product.optionGroups ?? [],
  }]));
  for (const edit of await readMenuEdits()) {
    if (edit.deleted) {
      entries.delete(edit.id);
      continue;
    }
    const original = MENU_BY_ID.get(edit.id);
    const settings = menuSettingsSchema.safeParse({
      ...edit.settings,
      optionGroups: edit.settings.optionGroups ?? original?.optionGroups ?? [],
    });
    if (!settings.success) {
      console.error(`[menu:load] Ignoring invalid saved edit for ${edit.id}`, settings.error.issues);
      continue;
    }
    entries.set(edit.id, { ...settings.data, id: edit.id, revision: edit.revision });
  }
  return [...entries.values()];
});

export const getPublicMenu = cache(async (): Promise<MenuProduct[]> => {
  const entries = await getMenuEntries();
  return entries.filter((entry) => entry.availability !== "hidden").map((entry) => {
    const original = MENU_BY_ID.get(entry.id);
    return {
      ...original,
      id: entry.id,
      name: entry.name,
      description: entry.description,
      category: entry.category,
      priceCents: entry.priceCents ?? 0,
      priceLabel: entry.priceCents === null
        ? (original?.priceLabel && !original.priceCents ? original.priceLabel : "Ask in store")
        : entry.availability === "in_store" && entry.priceCents === original?.priceCents
          ? original.priceLabel
          : undefined,
      image: entry.image ?? original?.image ?? "/images/menu/photo-placeholder.webp",
      imageAlt: entry.imageAlt || original?.imageAlt || entry.name,
      optionGroups: entry.optionGroups ?? [],
      orderable: entry.availability === "online",
      soldOut: entry.availability === "sold_out",
    };
  });
});

// Compare revisions so edits from two staff sessions cannot silently overwrite each other.
export async function saveMenuEntry(id: string, settings: MenuSettings, expectedRevision: string | null) {
  const edit = { id, revision: crypto.randomUUID(), settings, deleted: false };
  const supabase = getSupabaseAdmin();
  if (supabase) {
    if (expectedRevision === null) {
      const { error } = await supabase.from("menu_edits").insert(edit);
      if (error?.code === "23505") return null;
      if (error) throw new Error(`Could not save the menu: ${error.message}`);
    } else {
      const { data, error } = await supabase.from("menu_edits")
        .update(edit).eq("id", id).eq("revision", expectedRevision).select("revision").maybeSingle();
      if (error) throw new Error(`Could not save the menu: ${error.message}`);
      if (!data) return null;
    }
    return edit.revision;
  }

  const job = menuWrites.then(async () => {
    const edits = await readLocalMenu();
    const index = edits.findIndex((entry) => entry.id === id);
    if ((edits[index]?.revision ?? null) !== expectedRevision) return null;
    if (index === -1) edits.push(edit);
    else edits[index] = edit;
    await fs.mkdir(ORDER_DATA_DIR, { recursive: true });
    const tempFile = `${MENU_FILE}.tmp`;
    await fs.writeFile(tempFile, JSON.stringify(edits, null, 2), "utf8");
    await fs.rename(tempFile, MENU_FILE);
    return edit.revision;
  });
  menuWrites = job.catch(() => undefined);
  return job;
}

export async function deleteMenuEntry(id: string) {
  const current = (await getMenuEntries()).find((entry) => entry.id === id);
  if (!current) return false;
  const edit: MenuEdit = {
    id,
    revision: crypto.randomUUID(),
    settings: current,
    deleted: true,
  };
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase.from("menu_edits").upsert(edit);
    if (error) throw new Error(`Could not delete the menu item: ${error.message}`);
    return true;
  }
  const job = menuWrites.then(async () => {
    const edits = await readLocalMenu();
    const index = edits.findIndex((entry) => entry.id === id);
    if (index === -1) edits.push(edit);
    else edits[index] = edit;
    await fs.mkdir(ORDER_DATA_DIR, { recursive: true });
    const tempFile = `${MENU_FILE}.tmp`;
    await fs.writeFile(tempFile, JSON.stringify(edits, null, 2), "utf8");
    await fs.rename(tempFile, MENU_FILE);
    return true;
  });
  menuWrites = job.catch(() => undefined);
  return job;
}
