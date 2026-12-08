import { Trash } from "@/components/icons";

export function UnavailableCartItem({ name, onRemove }: { name?: string; onRemove: () => void }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-paper p-3">
      <div>
        <p className="text-xs font-extrabold">{name ?? "Item removed from the menu"}</p>
        <p className="mt-1 text-xs font-semibold text-flame">Unavailable for online pickup</p>
      </div>
      <button type="button" onClick={onRemove} className="inline-flex items-center gap-1 text-xs font-bold hover:text-flame">
        <Trash /> Remove
      </button>
    </li>
  );
}
