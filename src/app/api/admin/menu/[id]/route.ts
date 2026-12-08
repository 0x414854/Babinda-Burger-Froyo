import { z } from "zod";
import { MENU_BY_ID } from "@/data/menu";
import { isAdminAuthenticated } from "@/lib/auth";
import { menuSettingsSchema } from "@/lib/menu-settings";
import { deleteMenuEntry, saveMenuEntry } from "@/lib/menu-store";

const updateSchema = z.object({
  settings: menuSettingsSchema,
  revision: z.uuid().nullable(),
});

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Sign in to edit the menu." }, { status: 401 });
  }

  const { id } = await params;
  if (!MENU_BY_ID.has(id) && !(id.startsWith("custom-") && z.uuid().safeParse(id.slice(7)).success)) {
    return Response.json({ error: "Unknown menu item." }, { status: 404 });
  }

  const input = updateSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) {
    return Response.json({ error: input.error.issues[0].message }, { status: 400 });
  }

  try {
    const revision = await saveMenuEntry(id, input.data.settings, input.data.revision);
    if (!revision) {
      return Response.json({ error: "This item has changed. Reload the page and try again." }, { status: 409 });
    }
    return Response.json({ revision });
  } catch (error) {
    console.error("[menu:save]", error);
    return Response.json({ error: "Could not save this menu item. Please try again." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Sign in to delete menu items." }, { status: 401 });
  }
  const { id } = await params;
  if (!MENU_BY_ID.has(id) && !(id.startsWith("custom-") && z.uuid().safeParse(id.slice(7)).success)) {
    return Response.json({ error: "Unknown menu item." }, { status: 404 });
  }
  try {
    if (!(await deleteMenuEntry(id))) return Response.json({ error: "Menu item not found." }, { status: 404 });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("[menu:delete]", error);
    return Response.json({ error: "Could not delete this menu item." }, { status: 500 });
  }
}
