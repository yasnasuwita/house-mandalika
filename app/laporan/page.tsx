import Link from "next/link";
import { listTransactions } from "@/lib/db";
import { formatRupiah, formatDateShort, todayStr } from "@/lib/format";
import { EXPENSE_CATEGORIES, CATEGORY_COLORS, PEOPLE } from "@/lib/categories";
import DonutChart from "@/components/DonutChart";

export const dynamic = "force-dynamic";

function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(month: string): string {
  const [y, m] = month.split("-").map(Number);
  const names = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ];
  return `${names[m - 1]} ${y}`;
}

export default async function LaporanPage({
  searchParams,
}: {
  searchParams: { month?: string };
}) {
  const today = todayStr();
  const month = searchParams.month ?? today.slice(0, 7);

  const allTx = await listTransactions();
  const monthTx = allTx.filter((t) => t.date.startsWith(month)).sort((a, b) => (a.date < b.date ? 1 : -1));

  const total = monthTx.reduce((sum, t) => sum + t.amount, 0);

  const byCategory: Record<string, number> = {};
  for (const t of monthTx) byCategory[t.category] = (byCategory[t.category] ?? 0) + t.amount;
  const slices = EXPENSE_CATEGORIES.filter((c) => (byCategory[c] ?? 0) > 0).map((c) => ({
    label: c,
    color: CATEGORY_COLORS[c],
    amount: byCategory[c],
  }));

  const byPerson: Record<string, number> = {};
  for (const t of monthTx) byPerson[t.person] = (byPerson[t.person] ?? 0) + t.amount;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-bold">📊 Laporan Keuangan</h1>
        <p className="text-xs text-zinc-500">Ringkasan &amp; riwayat pengeluaran bulanan</p>
      </header>

      <div className="flex items-center justify-between">
        <Link href={`/laporan?month=${shiftMonth(month, -1)}`} className="text-sm text-zinc-500">‹ Bulan lalu</Link>
        <h2 className="text-sm font-bold">{monthLabel(month)}</h2>
        <Link href={`/laporan?month=${shiftMonth(month, 1)}`} className="text-sm text-zinc-500">Bulan depan ›</Link>
      </div>

      <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
        {slices.length === 0 ? (
          <p className="py-6 text-center text-xs text-zinc-400">Belum ada transaksi bulan ini</p>
        ) : (
          <DonutChart slices={slices} total={total} />
        )}
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-bold">Breakdown per Orang</h2>
        <div className="space-y-2">
          {PEOPLE.map((p) => {
            const amount = byPerson[p] ?? 0;
            const pct = total > 0 ? Math.round((amount / total) * 100) : 0;
            return (
              <div key={p}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">{p}</span>
                  <span className="text-zinc-500">{formatRupiah(amount)} ({pct}%)</span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                  <div className="h-full rounded-full bg-indigo-500" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Riwayat Transaksi</h2>
          <Link href="/keuangan" className="text-xs font-medium text-indigo-600">+ Edit di Keuangan</Link>
        </div>
        {monthTx.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-200 p-4 text-center text-xs text-zinc-400">
            Tidak ada data
          </p>
        ) : (
          <ul className="space-y-2">
            {monthTx.map((t) => (
              <li key={t.id} className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-white p-3 shadow-sm">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[t.category] }} />
                <span className="flex-1 min-w-0">
                  <span className="block truncate text-sm font-semibold">{t.category}</span>
                  <span className="block truncate text-xs text-zinc-500">
                    {formatDateShort(t.date)} · {t.person}{t.note ? ` · ${t.note}` : ""}
                  </span>
                </span>
                <span className="shrink-0 text-sm font-bold">{formatRupiah(t.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
