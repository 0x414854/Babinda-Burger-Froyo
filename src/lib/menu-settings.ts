import { z } from "zod";
import { CATEGORY_BY_ID, type MenuCategoryId } from "@/data/menu";

export const MENU_AVAILABILITIES = ["online", "in_store", "sold_out", "hidden"] as const;

export const MENU_AVAILABILITY_LABELS = {
  online: "Available online",
  in_store: "In store only",
  sold_out: "Sold out",
  hidden: "Hidden",
} as const;

// Uploaded photos are served by our own image route. Bundled menu photos are
// also accepted so edits saved before photo uploads existed keep loading.
// Keeping the field to these shapes stops an edit pointing at a remote image.
export const MENU_IMAGE_URL_PATTERN =
  /^(?:\/api\/menu-images\/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.webp|\/images\/menu\/[a-z0-9][a-z0-9-]*\.webp)$/;

export const menuSettingsSchema = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(600),
  category: z.custom<MenuCategoryId>((value) => CATEGORY_BY_ID.has(value as MenuCategoryId)),
  priceCents: z.number().int().min(1).max(99999).nullable(),
  availability: z.enum(MENU_AVAILABILITIES),
  image: z.string().trim().regex(MENU_IMAGE_URL_PATTERN, "Upload a photo from the item editor.").nullable().default(null),
  imageAlt: z.string().trim().max(160).default(""),
}).refine((settings) => settings.availability !== "online" || settings.priceCents !== null, {
  message: "Set a price before making this item available online.",
});

export type MenuSettings = z.infer<typeof menuSettingsSchema>;

export type MenuEntry = MenuSettings & {
  id: string;
  revision: string | null;
};
