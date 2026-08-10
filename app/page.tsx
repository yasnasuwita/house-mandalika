import Link from "next/link";
import { listTransactions, listMaintenance, listAgenda, listLinks } from "@/lib/db";
import { formatRupiah, formatDateShort, todayStr, addDaysStr } from "@/lib/format";
import { computeDueDate, computeStatus, STATUS_STYLE } from "@/lib/maintenance";
import { occursOn } from "@/lib/agenda";
import { AGENDA_TYPE_BADGE } from "@/lib/categories";
import IconGrid from "@/components/IconGrid";
import StatCard from "@/components/StatCard";
import { logoutAction } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const today = todayStr();
  const monthPrefix = today.slice(0, 7); // YYYY-MM

  const [transactions, maintenance, agenda, links] = await Promise.all([
    listTransactions(),
    listMaintenance(),
    listAgenda(),
    listLinks(),
  ]);

  const monthTotal = transactions
    .filter((t) => t.date.startsWith(monthPrefix))
    .reduce((sum, t) => sum + t.amount, 0);

  const maintenanceAttention = maintenance
    .filter((m) => m.type === "rutin")
    .map((m) => ({ item: m, status: computeStatus(m), due: computeDueDate(m) }))
    .filter((x) => x.status === "Jatuh Tempo" || x.status === "Segera")
    .sort((a, b) => (a.due ?? "").localeCompare(b.due ?? ""));

  const in7 = addDaysStr(today, 7);
  const upcomingAgenda = agenda
    .filter((e) => {
      // check occurrence within [today, in7]
      for (let i = 0; i <= 7; i++) {
        if (occursOn(e, addDaysStr(today, i))) return true;
      }
      return false;
    })
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs text-zinc-500">Selamat datang di</p>
          <h1 className="text-xl font-bold">🏡 Casa de Mandalika</h1>
        </div>
        <form action={logoutAction}>
          <button className="text-xs font-medium text-zinc-400 underline underline-offset-2">
            Keluar
          </button>
        </form>
      </header>

      <IconGrid />

      <section className="grid grid-cols-2 gap-3">
        <StatCard label="Pengeluaran Bulan Ini" value={formatRupiah(monthTotal)} />
        <StatCard
          label="Maintenance Perlu Perhatian"
          value={String(maintenanceAttention.length)}
          accent={maintenanceAttention.length > 0 ? "text-red-600" : "text-ink"}
        />
        <StatCard label="Agenda 7 Hari Ke Depan" value={String(upcomingAgenda.length)} />
        <StatCard label="Tautan Tersimpan" value={String(links.length)} />
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-bold">🛠️ Perlu Perhatian</h2>
          <Link href="/maintenance" className="text-xs font-medium text-indigo-600">
            Lihat semua
          </Link>
        </div>
        {maintenanceAttention.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-200 p-4 text-center text-xs text-zinc-400">
            Tidak ada item maintenance yang perlu perhatian 🎉
          </p>
        ) : (
          <ul className="space-y-2">
            {maintenanceAttention.slice(0, 5).map(({ item, status, due }) => (
              <li
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-3 shadow-sm"
              >
                <div>
                  <p className="text-sm font-semibold">{item.name}</p>
                  <p className="text-xs text-zinc-500">
                    {item.object} · Jatuh tempo {due ? formatDateShort(due) : "-"}
                  </p>
                </div>
                {status && (
                  <span className={`rounded-full px-2 py-1 text-[11px] font-semibold ${STATUS_STYLE[status]}`}>
                    {status}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-bold">📅 Agenda Terdekat</h2>
          <Link href="/agenda" className="text-xs font-medium text-indigo-600">
            Lihat semua
          </Link>
        </div>
        {upcomingAgenda.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-200 p-4 text-center text-xs text-zinc-400">
            Belum ada agenda dalam 7 hari ke depan
          </p>
        ) : (
          <ul className="space-y-2">
            {upcomingAgenda.map((e) => (
              <li
                key={e.id}
                className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-3 shadow-sm"
              >
                <div>
                  <p className="text-sm font-semibold">{e.title}</p>
                  <p className="text-xs text-zinc-500">{formatDateShort(e.date)}</p>
                </div>
                <span className={`rounded-full px-2 py-1 text-[11px] font-semibold ${AGENDA_TYPE_BADGE[e.type] ?? "bg-zinc-100 text-zinc-700"}`}>
                  {e.type}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
