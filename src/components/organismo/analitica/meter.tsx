export function Meter({ label, value }: { label: string; value: number | null }) {
  const width = value === null ? 0 : Math.max(0, Math.min(100, value));
  const color =
    value === null
      ? "var(--text-muted)"
      : value >= 80
        ? "var(--success)"
        : value >= 50
          ? "var(--warning)"
          : "var(--error)";
  return (
    <div className="grid gap-1">
      <div className="flex items-baseline justify-between gap-3 text-small">
        <span className="text-ink">{label}</span>
        <span className="font-semibold tabular-nums text-ink">{value === null ? "—" : value.toFixed(1)}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full" style={{ width: `${width}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}
