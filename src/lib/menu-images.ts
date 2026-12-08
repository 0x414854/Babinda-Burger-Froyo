import { promises as fs } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import type { SupabaseClient } from "@supabase/supabase-js";
import { ORDER_DATA_DIR } from "@/lib/order-data-directory";
import { getSupabaseAdmin } from "@/lib/supabase";

const MENU_IMAGE_BUCKET = "menu-images";
const MENU_IMAGE_DIR = path.join(ORDER_DATA_DIR, "menu-images");
const OUTPUT_SIZE = 1200;
const INPUT_FORMATS = new Set(["jpeg", "png", "webp", "avif", "gif", "tiff"]);

export const MAX_MENU_IMAGE_UPLOAD_BYTES = 10 * 1024 * 1024;
export const MENU_IMAGE_NAME_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.webp$/;

export class MenuImageError extends Error {}

let bucketChecked = false;

async function ensureMenuImageBucket(supabase: SupabaseClient) {
  if (bucketChecked) return;

  const { data } = await supabase.storage.getBucket(MENU_IMAGE_BUCKET);
  if (!data) {
    const { error } = await supabase.storage.createBucket(MENU_IMAGE_BUCKET, {
      public: false,
      fileSizeLimit: MAX_MENU_IMAGE_UPLOAD_BYTES,
    });
    if (error && !/already exists/i.test(error.message)) {
      throw new Error(`Could not prepare menu photo storage: ${error.message}`);
    }
  }
  bucketChecked = true;
}

export async function saveMenuImage(input: Buffer) {
  let metadata;
  try {
    metadata = await sharp(input, {
      animated: false,
      failOn: "error",
      limitInputPixels: 40_000_000,
    }).metadata();
  } catch {
    throw new MenuImageError("That file could not be read as a photo. Try a JPG, PNG, WebP or AVIF image.");
  }

  if (!metadata.format || !INPUT_FORMATS.has(metadata.format)) {
    throw new MenuImageError("Use a JPG, PNG, WebP or AVIF photo.");
  }

  let output: Buffer;
  try {
    output = await sharp(input, {
      animated: false,
      failOn: "error",
      limitInputPixels: 40_000_000,
    })
      .rotate()
      .resize(OUTPUT_SIZE, OUTPUT_SIZE, { fit: "cover", position: "attention" })
      .webp({ quality: 82, effort: 4 })
      .toBuffer();
  } catch {
    throw new MenuImageError("That photo could not be processed. Try another file.");
  }

  const name = `${crypto.randomUUID()}.webp`;
  const supabase = getSupabaseAdmin();

  if (supabase) {
    await ensureMenuImageBucket(supabase);
    const { error } = await supabase.storage.from(MENU_IMAGE_BUCKET).upload(name, output, {
      contentType: "image/webp",
      cacheControl: "31536000",
      upsert: false,
    });
    if (error) throw new Error(`Could not save the menu photo: ${error.message}`);
  } else {
    await fs.mkdir(MENU_IMAGE_DIR, { recursive: true });
    await fs.writeFile(path.join(MENU_IMAGE_DIR, name), output);
  }

  return { url: `/api/menu-images/${name}`, width: OUTPUT_SIZE, height: OUTPUT_SIZE };
}

export async function readMenuImage(name: string) {
  if (!MENU_IMAGE_NAME_PATTERN.test(name)) return null;

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase.storage.from(MENU_IMAGE_BUCKET).download(name);
    if (error || !data) return null;
    return new Uint8Array(await data.arrayBuffer());
  }

  try {
    return new Uint8Array(await fs.readFile(path.join(MENU_IMAGE_DIR, name)));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
