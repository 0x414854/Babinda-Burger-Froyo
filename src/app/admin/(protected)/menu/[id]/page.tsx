import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft } from "@/components/icons";
import { MenuEditor } from "@/components/admin/menu-editor";
import { MENU_BY_ID } from "@/data/menu";
import { isAdminAuthenticated } from "@/lib/auth";
import { getMenuEntries } from "@/lib/menu-store";

export const metadata: Metadata = { title: "Edit menu item" };

export default async function EditMenuPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const { id } = await params;
  const isNew = id === "new";
  const entry = isNew ? undefined : (await getMenuEntries()).find((item) => item.id === id);
  if (!isNew && !entry) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/admin/menu" className="inline-flex items-center gap-1 text-xs font-bold text-muted hover:text-ink">
        <ChevronLeft className="size-4" /> Back to menu
      </Link>
      <h1 className="mt-4 break-words font-display text-4xl font-extrabold tracking-tight">
        {entry?.name ?? "Add a menu item"}
      </h1>
      <MenuEditor
        key={id}
        itemId={entry?.id ?? `custom-${randomUUID()}`}
        entry={entry}
        previewImage={entry ? MENU_BY_ID.get(entry.id)?.image : "/images/menu/photo-placeholder.webp"}
        previewImageAlt={entry ? MENU_BY_ID.get(entry.id)?.imageAlt : undefined}
      />
    </div>
  );
}
