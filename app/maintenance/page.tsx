import Link from "next/link";
import { listMaintenance } from "@/lib/db";
import { formatDateShort } from "@/lib/format";
import { computeDueDate, computeStatus, STATUS_STYLE, ADHOC_STATUS_STYLE } from "@/lib/maintenance";
import { MAINTENANCE_OBJECTS, ADHOC_STATUSES } from "@/lib/categories";
import { buildGoogleCalendarUrl } from "@/lib/gcal";
import {
  createMaintenanceAction,
  updateMaintenanceAction,
  deleteMaintenanceAction,
  markMaintenanceDoneAction,
} from "@/app/actions";
import ConfirmSubmitButton from "@/components/ConfirmSubmitButton";

export const dynamic = "force-dynamic";

export default async function MaintenancePage({
  searchParams,
}: {
  searchParams: { filter?: "semua" | "rutin" | "adhoc" };
}) {
  const filter = searchParams.filter ?? "semua";
  const items = await listMaintenance();
  const filtered = items.filter((i) => (filter === "semua" ? true : i.type === filter));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-bold">🛠️ Maintenance</h1>
        <p className="text-xs text-zinc-500">Rumah, kendaraan, elektronik &amp; lainnya</p>
      </header>

      <details key={`add-rutin-${items.length}`} className="group rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-indigo-600">
          + Tambah Item Rutin
        </summary>
        <form action={createMaintenanceAction} className="space-y-3 border-t border-zinc-100 p-4">
          <input type="hidden" name="type" value="rutin" />
          <Field label="Nama Item">
            <input type="text" name="name" required className="input" placeholder="Contoh: Servis AC" />
          </Field>
          <Field label="Objek">
            <select name="object" required defaultValue="Rumah" className="input">
              {MAINTENANCE_OBJECTS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </Field>
          <Field label="Terakhir Dilakukan">
            <input type="date" name="last_done_date" required className="input" />
          </Field>
          <Field label="Interval (bulan)">
            <input type="number" name="interval_months" min="1" step="1" required className="input" placeholder="Contoh: 6" />
          </Field>
          <button type="submit" className="btn-primary w-full">Simpan Item Rutin</button>
        </form>
      </details>

      <details key={`add-adhoc-${items.length}`} className="group rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-indigo-600">
          + Tambah Item Adhoc
        </summary>
        <form action={createMaintenanceAction} className="space-y-3 border-t border-zinc-100 p-4">
          <input type="hidden" name="type" value="adhoc" />
          <Field label="Nama Item">
            <input type="text" name="name" required className="input" placeholder="Contoh: Genteng bocor" />
          </Field>
          <Field label="Objek">
            <select name="object" required defaultValue="Rumah" className="input">
              {MAINTENANCE_OBJECTS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </Field>
          <Field label="Tanggal Lapor">
            <input type="date" name="report_date" required className="input" />
          </Field>
          <Field label="Status">
            <select name="status" required defaultValue="Pending" className="input">
              {ADHOC_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
          <button type="submit" className="btn-primary w-full">Simpan Item Adhoc</button>
        </form>
      </details>

      <div className="flex gap-2">
        {(["semua", "rutin", "adhoc"] as const).map((f) => (
          <Link
            key={f}
            href={`/maintenance?filter=${f}`}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
              filter === f ? "bg-indigo-600 text-white" : "bg-zinc-100 text-zinc-600"
            }`}
          >
            {f}
          </Link>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-zinc-200 p-4 text-center text-xs text-zinc-400">
          Belum ada item
        </p>
      ) : (
        <ul className="space-y-2">
          {filtered.map((item) => {
            const due = computeDueDate(item);
            const status = computeStatus(item);
            const gcalDate = item.type === "rutin" ? due : item.report_date;
            return (
              <li key={item.id} className="rounded-xl border border-zinc-200 bg-white shadow-sm">
                <details>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2.5">
                    <span className="flex-1 min-w-0">
                      <span className="block truncate text-sm font-semibold">{item.name}</span>
                      <span className="block truncate text-xs text-zinc-500">
                        {item.object} · {item.type === "rutin" ? `Jatuh tempo ${due ? formatDateShort(due) : "-"}` : `Lapor ${item.report_date ? formatDateShort(item.report_date) : "-"}`}
                      </span>
                    </span>
                    {item.type === "rutin" && status && (
                      <span className={`shrink-0 rounded-full px-2 py-1 text-[11px] font-semibold ${STATUS_STYLE[status]}`}>
                        {status}
                      </span>
                    )}
                    {item.type === "adhoc" && item.status && (
                      <span className={`shrink-0 rounded-full px-2 py-1 text-[11px] font-semibold ${ADHOC_STATUS_STYLE[item.status]}`}>
                        {item.status}
                      </span>
                    )}
                  </summary>
                  <div className="space-y-3 border-t border-zinc-100 p-3">
                    <div className="flex flex-wrap gap-2">
                      {item.type === "rutin" && (
                        <form action={markMaintenanceDoneAction}>
                          <input type="hidden" name="id" value={item.id} />
                          <input type="hidden" name="name" value={item.name} />
                          <button type="submit" className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white">
                            ✓ Tandai Selesai
                          </button>
                        </form>
                      )}
                      {gcalDate && (
                        <a
                          href={buildGoogleCalendarUrl({
                            title: `${item.name} (${item.object})`,
                            date: gcalDate,
                            details: `Maintenance ${item.type} - Casa de Mandalika`,
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600"
                        >
                          🔔 Tambah ke Google Calendar
                        </a>
                      )}
                    </div>

                    <form action={updateMaintenanceAction} className="space-y-2">
                      <input type="hidden" name="id" value={item.id} />
                      <input type="hidden" name="type" value={item.type} />
                      <Field label="Nama Item">
                        <input type="text" name="name" defaultValue={item.name} required className="input" />
                      </Field>
                      <Field label="Objek">
                        <select name="object" defaultValue={item.object} required className="input">
                          {MAINTENANCE_OBJECTS.map((o) => <option key={o} value={o}>{o}</option>)}
                        </select>
                      </Field>
                      {item.type === "rutin" ? (
                        <>
                          <Field label="Terakhir Dilakukan">
                            <input type="date" name="last_done_date" defaultValue={item.last_done_date ?? ""} required className="input" />
                          </Field>
                          <Field label="Interval (bulan)">
                            <input type="number" name="interval_months" min="1" step="1" defaultValue={item.interval_months ?? ""} required className="input" />
                          </Field>
                        </>
                      ) : (
                        <>
                          <Field label="Tanggal Lapor">
                            <input type="date" name="report_date" defaultValue={item.report_date ?? ""} required className="input" />
                          </Field>
                          <Field label="Status">
                            <select name="status" defaultValue={item.status ?? "Pending"} required className="input">
                              {ADHOC_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                          </Field>
                        </>
                      )}
                      <button type="submit" className="btn-primary w-full">Simpan Perubahan</button>
                    </form>
                    <form action={deleteMaintenanceAction}>
                      <input type="hidden" name="id" value={item.id} />
                      <ConfirmSubmitButton
                        message="Hapus item maintenance ini?"
                        className="w-full rounded-xl border border-red-200 bg-red-50 py-2 text-sm font-semibold text-red-600"
                      >
                        Hapus Item
                      </ConfirmSubmitButton>
                    </form>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}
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
