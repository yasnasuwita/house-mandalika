import { formatRupiah } from "@/lib/format";

export type DonutSlice = { label: string; color: string; amount: number };

export default function DonutChart({ slices, total }: { slices: DonutSlice[]; total: number }) {
  let acc = 0;
  const stops: string[] = [];
  for (const s of slices) {
    const from = (acc / total) * 100;
    acc += s.amount;
    const to = (acc / total) * 100;
    stops.push(`${s.color} ${from}% ${to}%`);
  }
  const gradient = stops.length > 0 ? `conic-gradient(${stops.join(", ")})` : "#e1e0d9";

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className="relative h-44 w-44 rounded-full"
        style={{ background: gradient }}
        role="img"
        aria-label={`Sebaran pengeluaran per kategori, total ${formatRupiah(total)}`}
      >
        <div className="absolute inset-4 flex flex-col items-center justify-center rounded-full bg-white text-center shadow-inner">
          <span className="text-[10px] font-medium text-zinc-400">Total</span>
          <span className="text-sm font-bold leading-tight">{formatRupiah(total)}</span>
        </div>
      </div>

      <ul className="w-full space-y-1.5">
        {slices.map((s) => {
          const pct = total > 0 ? Math.round((s.amount / total) * 100) : 0;
          return (
            <li key={s.label} className="flex items-center gap-2 text-xs">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
              <span className="flex-1 truncate text-zinc-700">{s.label}</span>
              <span className="shrink-0 font-semibold text-zinc-500">{pct}%</span>
              <span className="shrink-0 font-semibold">{formatRupiah(s.amount)}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
