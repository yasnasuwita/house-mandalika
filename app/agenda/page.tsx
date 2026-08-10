import Link from "next/link";
import { listAgenda, listMaintenance } from "@/lib/db";
import { formatDateShort, todayStr } from "@/lib/format";
import { occursOn } from "@/lib/agenda";
import { computeDueDate } from "@/lib/maintenance";
import { AGENDA_TYPES, AGENDA_TYPE_BADGE, AGENDA_TYPE_DOT } from "@/lib/categories";
import { buildGoogleCalendarUrl } from "@/lib/gcal";
import { createAgendaAction, updateAgendaAction, deleteAgendaAction } from "@/app/actions";
import ConfirmSubmitButton from "@/components/ConfirmSubmitButton";

export const dynamic = "force-dynamic";

const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const DOW = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

type Occurrence = {
  id: string;
  title: string;
  date: string;
  type: string;
  note: string | null;
  editable: boolean;
  sourceId?: number;
  recurring_yearly?: boolean;
};

export default async function AgendaPage({
  searchParams,
}: {
  searchParams: { month?: string };
}) {
  const today = todayStr();
  const month = searchParams.month ?? today.slice(0, 7);
  const [year, mon] = month.split("-").map(Number);
  const month0 = mon - 1;

  const [agenda, maintenance] = await Promise.all([listAgenda(), listMaintenance()]);

  const first = new Date(Date.UTC(year, month0, 1));
  const startDow = first.getUTCDay();
  const daysInThisMonth = new Date(Date.UTC(year, month0 + 1, 0)).getUTCDate();
  const totalCells = Math.ceil((startDow + daysInThisMonth) / 7) * 7;
  const gridDays: string[] = [];
  for (let i = 0; i < totalCells; i++) {
    const d = new Date(Date.UTC(year, month0, 1 - startDow + i));
    gridDays.push(d.toISOString().slice(0, 10));
  }

  const occByDate: Record<string, Occurrence[]> = {};
  const occurrences: Occurrence[] = [];

  for (const day of gridDays) {
    if (!day.startsWith(month)) continue;
    for (const e of agenda) {
      if (occursOn(e, day)) {
        const occ: Occurrence = {
          id: `agenda-${e.id}-${day}`,
          title: e.title,
          date: day,
          type: e.type,
          note: e.note,
          editable: true,
          sourceId: e.id,
          recurring_yearly: e.recurring_yearly,
        };
        (occByDate[day] ??= []).push(occ);
        occurrences.push(occ);
      }
    }
    for (const m of maintenance) {
      if (m.type !== "rutin") continue;
      const due = computeDueDate(m);
      if (due === day) {
        const occ: Occurrence = {
          id: `maint-${m.id}-${day}`,
          title: `${m.name} (${m.object})`,
          date: day,
          type: "Maintenance",
          note: "Jadwal dari modul Maintenance",
          editable: false,
        };
        (occByDate[day] ??= []).push(occ);
        occurrences.push(occ);
      }
    }
  }
  occurrences.sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-bold">📅 Agenda</h1>
        <p className="text-xs text-zinc-500">Kalender keluarga &amp; jadwal maintenance</p>
      </header>

      <details key={`add-agenda-${agenda.length}`} className="group rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-indigo-600">
          + Tambah Agenda
        </summary>
        <form action={createAgendaAction} className="space-y-3 border-t border-zinc-100 p-4">
          <Field label="Judul">
            <input type="text" name="title" required className="input" placeholder="Contoh: Kontrol dokter" />
          </Field>
          <Field label="Tanggal">
            <input type="date" name="date" required defaultValue={today} className="input" />
          </Field>
          <Field label="Tipe">
            <select name="type" required defaultValue="Appointment" className="input">
              {AGENDA_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
          <label className="flex items-center gap-2 text-xs text-zinc-600">
            <input type="checkbox" name="recurring_yearly" className="h-4 w-4 rounded border-zinc-300" />
            Berulang setiap tahun
          </label>
          <Field label="Catatan (opsional)">
            <input type="text" name="note" className="input" />
          </Field>
          <button type="submit" className="btn-primary w-full">Simpan Agenda</button>
        </form>
      </details>

      <div className="flex items-center justify-between">
        <Link href={`/agenda?month=${shiftMonth(month, -1)}`} className="text-sm text-zinc-500">‹</Link>
        <h2 className="text-sm font-bold">{MONTH_NAMES[month0]} {year}</h2>
        <Link href={`/agenda?month=${shiftMonth(month, 1)}`} className="text-sm text-zinc-500">›</Link>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {DOW.map((d) => (
          <div key={d} className="text-[10px] font-semibold text-zinc-400">{d}</div>
        ))}
        {gridDays.map((day) => {
          const inMonth = day.startsWith(month);
          const dayNum = Number(day.slice(8, 10));
          const isToday = day === today;
          const events = occByDate[day] ?? [];
          return (
            <div
              key={day}
              className={`flex aspect-square flex-col items-center justify-start gap-0.5 rounded-lg pt-1 text-[11px] ${
                inMonth ? "bg-white" : "bg-transparent text-zinc-300"
              } ${isToday ? "ring-2 ring-indigo-500" : ""}`}
            >
              <span className={inMonth ? "font-medium" : ""}>{dayNum}</span>
              <span className="flex flex-wrap justify-center gap-0.5">
                {events.slice(0, 3).map((e) => (
                  <span
                    key={e.id}
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: AGENDA_TYPE_DOT[e.type] ?? "#8a8a86" }}
                  />
                ))}
              </span>
            </div>
          );
        })}
      </div>

      <section className="space-y-2">
        <h2 className="text-sm font-bold">Daftar Agenda Bulan Ini</h2>
        {occurrences.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-200 p-4 text-center text-xs text-zinc-400">
            Belum ada agenda bulan ini
          </p>
        ) : (
          <ul className="space-y-2">
            {occurrences.map((occ) => (
              <li key={occ.id} className="rounded-xl border border-zinc-200 bg-white shadow-sm">
                {occ.editable ? (
                  <details>
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2.5">
                      <OccHeader occ={occ} />
                    </summary>
                    <div className="space-y-3 border-t border-zinc-100 p-3">
                      <GcalLink occ={occ} />
                      <form action={updateAgendaAction} className="space-y-2">
                        <input type="hidden" name="id" value={occ.sourceId} />
                        <Field label="Judul">
                          <input type="text" name="title" defaultValue={occ.title} required className="input" />
                        </Field>
                        <Field label="Tanggal">
                          <input type="date" name="date" defaultValue={occ.date} required className="input" />
                        </Field>
                        <Field label="Tipe">
                          <select name="type" defaultValue={occ.type} required className="input">
                            {AGENDA_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                          </select>
                        </Field>
                        <label className="flex items-center gap-2 text-xs text-zinc-600">
                          <input type="checkbox" name="recurring_yearly" defaultChecked={occ.recurring_yearly} className="h-4 w-4 rounded border-zinc-300" />
                          Berulang setiap tahun
                        </label>
                        <Field label="Catatan">
                          <input type="text" name="note" defaultValue={occ.note ?? ""} className="input" />
                        </Field>
                        <button type="submit" className="btn-primary w-full">Simpan Perubahan</button>
                      </form>
                      <form action={deleteAgendaAction}>
                        <input type="hidden" name="id" value={occ.sourceId} />
                        <ConfirmSubmitButton
                          message="Hapus agenda ini?"
                          className="w-full rounded-xl border border-red-200 bg-red-50 py-2 text-sm font-semibold text-red-600"
                        >
                          Hapus Agenda
                        </ConfirmSubmitButton>
                      </form>
                    </div>
                  </details>
                ) : (
                  <div className="space-y-2 px-3 py-2.5">
                    <OccHeader occ={occ} />
                    <p className="text-[11px] text-zinc-400">Diatur lewat modul Maintenance</p>
                    <GcalLink occ={occ} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function OccHeader({ occ }: { occ: Occurrence }) {
  return (
    <>
      <span className="flex-1 min-w-0">
        <span className="block truncate text-sm font-semibold">{occ.title}</span>
        <span className="block truncate text-xs text-zinc-500">{formatDateShort(occ.date)}</span>
      </span>
      <span className={`shrink-0 rounded-full px-2 py-1 text-[11px] font-semibold ${AGENDA_TYPE_BADGE[occ.type] ?? "bg-zinc-100 text-zinc-700"}`}>
        {occ.type}
      </span>
    </>
  );
}

function GcalLink({ occ }: { occ: Occurrence }) {
  return (
    <a
      href={buildGoogleCalendarUrl({ title: occ.title, date: occ.date, details: occ.note ?? undefined })}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-block rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600"
    >
      🔔 Tambah ke Google Calendar
    </a>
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
