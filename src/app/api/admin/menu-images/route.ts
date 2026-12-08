import { isAdminAuthenticated } from "@/lib/auth";
import {
  MAX_MENU_IMAGE_UPLOAD_BYTES,
  MenuImageError,
  saveMenuImage,
} from "@/lib/menu-images";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Sign in to upload a menu photo." }, { status: 401 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("photo");
  if (!(file instanceof File) || file.size === 0) {
    return Response.json({ error: "Choose a photo first." }, { status: 400 });
  }
  if (file.size > MAX_MENU_IMAGE_UPLOAD_BYTES) {
    return Response.json({ error: "The photo must be smaller than 10 MB." }, { status: 413 });
  }

  try {
    const result = await saveMenuImage(Buffer.from(await file.arrayBuffer()));
    return Response.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof MenuImageError) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    console.error("[menu:image-upload]", error);
    return Response.json({ error: "Could not save this photo. Please try again." }, { status: 500 });
  }
}
