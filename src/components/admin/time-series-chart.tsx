export function TimeSeriesChart({
  title,
  description,
  data,
  formatValue,
  stepUnit = 1,
  tone,
}: {
  title: string;
  description: string;
  data: { value: number; label: string }[];
  formatValue: (value: number) => string;
  stepUnit?: number;
  tone: "leaf" | "flame";
}) {
  const step = Math.max(stepUnit, Math.ceil(Math.max(...data.map((point) => point.value)) / 4 / stepUnit) * stepUnit);
  const max = step * 4;
  const ticks = [0, 25, 50, 75, 100].map((offset, index) => ({
    offset,
    label: formatValue(max - step * index),
  }));
  const last = data.length - 1;
  const width = 230;
  const x = (index: number) => index / last * width;
  const labelCount = data.length <= 7 ? data.length : 5;
  const marks = Array.from({ length: labelCount }, (_, index) => Math.round(index / (labelCount - 1) * last));
  const points = data.map((point, index) => `${x(index)},${100 - (point.value / max) * 100}`).join(" ");
  const colour = tone === "leaf" ? "text-leaf" : "text-flame";

  return (
    <figure className="flex min-w-0 flex-col rounded-2xl border border-line bg-paper p-4 sm:p-6">
      <figcaption>
        <h2 className="font-display text-xl font-extrabold tracking-tight">{title}</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted">{description}</p>
      </figcaption>
      <div className="mt-auto grid grid-cols-[max-content_minmax(0,1fr)] gap-x-2 gap-y-2 pt-6 sm:gap-x-3" aria-hidden="true">
        <div className="grid grid-cols-1 grid-rows-1 whitespace-nowrap text-right text-[11px] font-semibold leading-none tabular-nums text-muted sm:text-xs">
          {ticks.map(({ offset, label }) => (
            <span
              key={offset}
              className="relative col-start-1 row-start-1 -translate-y-1/2 self-start leading-none"
              style={{ top: `${offset}%` }}
            >
              {label}
            </span>
          ))}
        </div>
        <svg viewBox={`0 0 ${width} 100`} preserveAspectRatio="none" className={`h-36 w-full overflow-visible sm:h-44 ${colour}`}>
          {ticks.map(({ offset }) => (
            <line key={offset} x1="0" x2={width} y1={offset} y2={offset} stroke="var(--color-line)" vectorEffect="non-scaling-stroke" />
          ))}
          <line x1="0" x2="0" y1="0" y2="100" stroke="var(--color-muted)" strokeOpacity=".55" vectorEffect="non-scaling-stroke" />
          {marks.slice(1).map((index) => (
            <line key={index} x1={x(index)} x2={x(index)} y1="0" y2="100" stroke="var(--color-line)" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
          ))}
          <polygon points={`0,100 ${points} ${width},100`} fill="currentColor" opacity=".11" />
          <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="relative col-start-2 h-4 text-[10px] font-semibold tabular-nums text-muted sm:text-xs">
          {marks.map((index) => (
            <span
              key={index}
              className={`absolute ${index === 0 ? "" : index === last ? "-translate-x-full" : "-translate-x-1/2"}`}
              style={{ left: `${index / last * 100}%` }}
            >
              {data[index].label}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}
