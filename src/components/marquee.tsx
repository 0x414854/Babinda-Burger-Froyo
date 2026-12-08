const DEFAULT_ITEMS = [
  "Smash burgers",
  "Tropical froyo",
  "Crispy chips",
  "Local coffee",
  "Thickshakes",
  "Best in the Tropics",
];

export function Marquee({
  items = DEFAULT_ITEMS,
  tone = "mango",
  speed = "normal",
}: {
  items?: string[];
  tone?: "mango" | "ink" | "leaf";
  speed?: "normal" | "fast";
}) {
  const palette =
    tone === "ink"
      ? "bg-ink text-cream border-ink"
      : tone === "leaf"
        ? "bg-leaf text-cream border-leaf"
        : "bg-mango text-ink border-mango";

  const repeated = [...items, ...items];

  return (
    <div className={`overflow-hidden border-y ${palette}`}>
      <div
        className={`flex w-max items-center ${
          speed === "fast" ? "animate-marquee-fast" : "animate-marquee"
        }`}
      >
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center" aria-hidden={copy === 1}>
            {repeated.map((item, index) => (
              <span
                key={`${copy}-${item}-${index}`}
                className="flex items-center gap-5 whitespace-nowrap px-5 py-3 font-display text-xs font-extrabold uppercase tracking-[0.18em] md:text-sm"
              >
                {item}
                <span className="font-sans text-base leading-none">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
