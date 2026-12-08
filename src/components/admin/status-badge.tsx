import { STATUS_META, type OrderStatus } from "@/lib/order";

const toneMap: Record<string, string> = {
  amber: "border-mango bg-mango/25 text-ink",
  green: "border-leaf/30 bg-leaf/10 text-leaf",
  orange: "border-flame/30 bg-flame/10 text-flame",
  neutral: "border-line bg-cream text-muted",
  red: "border-flame/40 bg-flame/10 text-flame",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.08em] ${
        toneMap[meta.tone] ?? toneMap.neutral
      }`}
    >
      <span className="size-1 rounded-full bg-current" />
      {meta.label}
    </span>
  );
}
