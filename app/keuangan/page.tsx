import Link from "next/link";
import { listTransactions, listBudgets } from "@/lib/db";
import { formatRupiah, formatDateShort, todayStr } from "@/lib/format";
import { EXPENSE_CATEGORIES, CATEGORY_COLORS, PEOPLE } from "@/lib/categories";
import {
  createTransactionAction,
  updateTransactionAction,
  deleteTransactionAction,
  upsertBudgetAction,
} from "@/app/actions";
import ConfirmSubmitButton from "@/components/ConfirmSubmitButton";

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

export default async function KeuanganPage({
  searchParams,
}: {
  searchParams: { month?: string; prefill?: string; category?: string; note?: string; date?: string };
}) {
  const today = todayStr();
  const month = searchParams.month ?? today.slice(0, 7);

  const [allTx, budgets] = await Promise.all([listTransactions(), listBudgets()]);
  const monthTx = allTx.filter((t) => t.date.startsWith(month)).sort((a, b) => (a.date < b.date ? 1 : -1));

  const spendByCategory: Record<string, number> = {};
  for (const t of monthTx) {
    spendByCategory[t.category] = (spendByCategory[t.category] ?? 0) + t.amount;
  }
  const budgetMap: Record<string, number> = {};
  for (const b of budgets) budgetMap[b.category] = b.amount;

  const openAdd = searchParams.prefill === "1";

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-bold">💰 Keuangan</h1>
        <p className="text-xs text-zinc-500">Catat &amp; kelola pengeluaran rumah tangga</p>
      </header>

      <details key={`add-${allTx.length}`} open={openAdd} className="group rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-indigo-600">
          + Tambah Transaksi
        </summary>
        <form action={createTransactionAction} className="space-y-3 border-t border-zinc-100 p-4">
          <Field label="Tanggal">
            <input type="date" name="date" defaultValue={searchParams.date ?? today} required className="input" />
          </Field>
          <Field label="Nominal (Rp)">
            <input type="number" name="amount" min="0" step="1" required className="input" placeholder="0" />
          </Field>
          <Field label="Kategori">
            <select name="category" required defaultValue={searchParams.category ?? ""} className="input">
              <option value="" disabled>Pilih kategori</option>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Siapa">
            <select name="person" required defaultValue="Saya" className="input">
              {PEOPLE.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </Field>
          <Field label="Catatan (opsional)">
            <input type="text" name="note" defaultValue={searchParams.note ?? ""} className="input" placeholder="Catatan" />
          </Field>
          <button type="submit" className="btn-primary w-full">Simpan Transaksi</button>
        </form>
      </details>

      <details className="group rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-indigo-600">
          🎯 Atur Budget per Kategori
        </summary>
        <div className="space-y-2 border-t border-zinc-100 p-4">
          {EXPENSE_CATEGORIES.map((c) => (
            <form key={c} action={upsertBudgetAction} className="flex items-center gap-2">
              <input type="hidden" name="category" value={c} />
              <span className="flex-1 text-xs text-zinc-600">{c}</span>
              <input
                type="number"
                name="amount"
                min="0"
                step="1"
                defaultValue={budgetMap[c] ?? ""}
                placeholder="0"
                className="w-28 rounded-lg border border-zinc-300 px-2 py-1.5 text-right text-xs"
              />
              <button type="submit" className="rounded-lg bg-indigo-50 px-2 py-1.5 text-xs font-semibold text-indigo-600">
                Simpan
              </button>
            </form>
          ))}
        </div>
      </details>

      {budgets.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-bold">Progress Budget · {monthLabel(month)}</h2>
          {budgets.map((b) => {
            const spent = spendByCategory[b.category] ?? 0;
            const pct = Math.min(100, Math.round((spent / b.amount) * 100));
            const over = spent > b.amount;
            return (
              <div key={b.category} className="rounded-xl border border-zinc-200 bg-white p-3 shadow-sm">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">{b.category}</span>
                  <span className={over ? "font-semibold text-red-600" : "text-zinc-500"}>
                    {formatRupiah(spent)} / {formatRupiah(b.amount)}
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className={`h-full rounded-full ${over ? "bg-red-500" : "bg-emerald-500"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                {over && <p className="mt-1 text-[11px] font-medium text-red-600">Melebihi budget!</p>}
              </div>
            );
          })}
        </section>
      )}

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <Link href={`/keuangan?month=${shiftMonth(month, -1)}`} className="text-sm text-zinc-500">‹</Link>
          <h2 className="text-sm font-bold">{monthLabel(month)}</h2>
          <Link href={`/keuangan?month=${shiftMonth(month, 1)}`} className="text-sm text-zinc-500">›</Link>
        </div>

        {monthTx.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-200 p-4 text-center text-xs text-zinc-400">
            Belum ada transaksi bulan ini
          </p>
        ) : (
          <ul className="space-y-2">
            {monthTx.map((t) => (
              <li key={t.id} className="rounded-xl border border-zinc-200 bg-white shadow-sm">
                <details>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2.5">
                    <span
                      className="mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: CATEGORY_COLORS[t.category] }}
                    />
                    <span className="flex-1 min-w-0">
                      <span className="block truncate text-sm font-semibold">{t.category}</span>
                      <span className="block truncate text-xs text-zinc-500">
                        {formatDateShort(t.date)} · {t.person}{t.note ? ` · ${t.note}` : ""}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-bold">{formatRupiah(t.amount)}</span>
                  </summary>
                  <div className="space-y-3 border-t border-zinc-100 p-3">
                    <form action={updateTransactionAction} className="space-y-2">
                      <input type="hidden" name="id" value={t.id} />
                      <Field label="Tanggal">
                        <input type="date" name="date" defaultValue={t.date} required className="input" />
                      </Field>
                      <Field label="Nominal (Rp)">
                        <input type="number" name="amount" min="0" step="1" defaultValue={t.amount} required className="input" />
                      </Field>
                      <Field label="Kategori">
                        <select name="category" defaultValue={t.category} required className="input">
                          {EXPENSE_CATEGORIES.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Siapa">
                        <select name="person" defaultValue={t.person} required className="input">
                          {PEOPLE.map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Catatan">
                        <input type="text" name="note" defaultValue={t.note ?? ""} className="input" />
                      </Field>
                      <button type="submit" className="btn-primary w-full">Simpan Perubahan</button>
                    </form>
                    <form action={deleteTransactionAction}>
                      <input type="hidden" name="id" value={t.id} />
                      <ConfirmSubmitButton
                        message="Hapus transaksi ini?"
                        className="w-full rounded-xl border border-red-200 bg-red-50 py-2 text-sm font-semibold text-red-600"
                      >
                        Hapus Transaksi
                      </ConfirmSubmitButton>
                    </form>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-zinc-500">{label}</span>
      {children}
    </label>
  );
}
