type RadarProduct = {
  id: string;
  name: string;
  ordered: number;
  collected: number;
};

const SERIES = [
  { key: "ordered", label: "Ordered", colour: "#9b4b0a", dotRadius: 4.5, dashed: false },
  { key: "collected", label: "Collected", colour: "var(--color-leaf)", dotRadius: 2.7, dashed: true },
] as const;

export function ProductRadar({ products }: { products: RadarProduct[] }) {
  const axisCount = Math.max(3, products.length);
  const radius = Math.max(106, axisCount * 4.1);
  const centre = Math.ceil(radius + 29);
  const size = centre * 2;
  const maxQuantity = products.reduce((max, { ordered, collected }) => Math.max(max, ordered, collected), 1);
  const step = Math.ceil(maxQuantity / 4);
  const scale = step * 4;
  const angles = Array.from({ length: axisCount }, (_, index) => index * 2 * Math.PI / axisCount - Math.PI / 2);
  const pointOnAxis = (angle: number, distance: number) => ({
    x: centre + Math.cos(angle) * distance,
    y: centre + Math.sin(angle) * distance,
  });
  const pointList = (points: { x: number; y: number }[]) => points.map(({ x, y }) => `${x},${y}`).join(" ");

  return (
    <figure className="min-w-0 rounded-xl border border-line bg-cream/40 p-3 sm:p-4">
      <figcaption id="product-radar-caption" className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-extrabold">Product radar</span>
        <span className="text-xs text-muted">Each ring = {step} {step === 1 ? "unit" : "units"}</span>
      </figcaption>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold">
        {SERIES.map((series) => (
          <span key={series.key} className="inline-flex items-center gap-1.5" style={{ color: series.colour }}>
            <span aria-hidden="true" className={`w-5 border-t-2 border-current ${series.dashed ? "border-dashed" : ""}`} />
            {series.label}
          </span>
        ))}
      </div>
      <div
        className="mt-2 overflow-x-auto rounded-lg"
        role={size > 320 ? "region" : undefined}
        tabIndex={size > 320 ? 0 : undefined}
        aria-labelledby={size > 320 ? "product-radar-caption" : undefined}
      >
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${size} ${size}`}
          className="mx-auto h-auto w-full"
          style={{ minWidth: size > 320 ? size : undefined, maxWidth: Math.max(size, 320) }}
        >
          {[1, 2, 3, 4].map((ring) => (
            <polygon
              key={ring}
              points={pointList(angles.map((angle) => pointOnAxis(angle, radius * ring / 4)))}
              fill="none"
              stroke="var(--color-line)"
            />
          ))}
          {products.map((product, index) => {
            const end = pointOnAxis(angles[index], radius);
            const label = pointOnAxis(angles[index], radius + 16);
            return (
              <g key={product.id}>
                <title>{`${product.name}: ${product.ordered} ordered, ${product.collected} collected`}</title>
                <line x1={centre} y1={centre} x2={end.x} y2={end.y} stroke="var(--color-line)" />
                <text x={label.x} y={label.y} textAnchor="middle" dominantBaseline="central" fontSize="11" fontWeight="700" fill="var(--color-ink)">
                  {index + 1}
                </text>
              </g>
            );
          })}
          {SERIES.map((series) => {
            const points = products.map((product, index) => pointOnAxis(angles[index], radius * product[series.key] / scale));
            const stroke = series.dashed ? "5 3" : undefined;
            return (
              <g key={series.key} style={{ color: series.colour }}>
                {products.length >= 3 ? (
                  <polygon points={pointList(points)} fill="currentColor" fillOpacity=".1" stroke="currentColor" strokeDasharray={stroke} strokeWidth="2" strokeLinejoin="round" />
                ) : (
                  <polyline points={pointList(points)} fill="none" stroke="currentColor" strokeDasharray={stroke} strokeWidth="2" />
                )}
                {points.map((point, index) => (
                  <circle key={products[index].id} cx={point.x} cy={point.y} r={series.dotRadius} fill="var(--color-paper)" stroke="currentColor" strokeWidth="2">
                    <title>{`${products[index].name} · ${series.label}: ${products[index][series.key]}`}</title>
                  </circle>
                ))}
              </g>
            );
          })}
        </svg>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-muted">Use the numbered axes to match products in the table.</p>
    </figure>
  );
}
