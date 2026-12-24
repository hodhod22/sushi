"use client";

const COLORS = ["#d4af67", "#f6f0e6", "#8c7340", "#c47b5a", "#7d9a78", "#6d7f99", "#b76e79", "#d9c7a3"];

export function BarChart({
  points,
  formatValue,
}: {
  points: { key: string; label: string; value: number }[];
  formatValue?: (value: number) => string;
}) {
  const max = Math.max(...points.map((point) => point.value), 1);

  return (
    <div className="flex h-52 items-end gap-2">
      {points.map((point) => (
        <div key={point.key} className="flex min-w-0 flex-1 flex-col items-center gap-2">
          <p className="text-[10px] text-muted">
            {point.value ? (formatValue ? formatValue(point.value) : point.value) : ""}
          </p>
          <div className="flex h-36 w-full items-end rounded-2xl bg-ink/60 px-1">
            <div
              className="w-full rounded-xl bg-gold"
              style={{ height: `${Math.max(6, (point.value / max) * 100)}%` }}
            />
          </div>
          <p className="truncate text-[11px] text-cream/80">{point.label}</p>
        </div>
      ))}
    </div>
  );
}

export function PieChart({
  slices,
}: {
  slices: { key: string; label: string; value: number }[];
}) {
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  let cursor = 0;
  const gradient =
    total === 0
      ? "#2a2a2d"
      : slices
          .map((slice, index) => {
            const start = (cursor / total) * 100;
            cursor += slice.value;
            const end = (cursor / total) * 100;
            return `${COLORS[index % COLORS.length]} ${start}% ${end}%`;
          })
          .join(", ");

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div
        className="h-40 w-40 shrink-0 rounded-full"
        style={{ background: `conic-gradient(${gradient})` }}
      />
      <ul className="w-full space-y-2 text-sm">
        {slices.map((slice, index) => (
          <li key={slice.key} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: COLORS[index % COLORS.length] }}
              />
              {slice.label}
            </span>
            <span className="text-muted">
              {total ? Math.round((slice.value / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
