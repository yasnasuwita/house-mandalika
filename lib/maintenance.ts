import type { MaintenanceItem } from "./types";
import { todayStr } from "./format";

export type MaintenanceStatus = "Jatuh Tempo" | "Segera" | "Terjadwal";

export function computeDueDate(item: MaintenanceItem): string | null {
  if (item.type !== "rutin" || !item.last_done_date || !item.interval_months) return null;
  const d = new Date(item.last_done_date + "T00:00:00Z");
  d.setUTCMonth(d.getUTCMonth() + item.interval_months);
  return d.toISOString().slice(0, 10);
}

export function computeStatus(item: MaintenanceItem): MaintenanceStatus | null {
  const due = computeDueDate(item);
  if (!due) return null;
  const today = todayStr();
  if (due < today) return "Jatuh Tempo";
  const in7 = new Date();
  in7.setUTCDate(in7.getUTCDate() + 7);
  if (due <= in7.toISOString().slice(0, 10)) return "Segera";
  return "Terjadwal";
}

export const STATUS_STYLE: Record<MaintenanceStatus, string> = {
  "Jatuh Tempo": "bg-red-100 text-red-700 border border-red-200",
  "Segera": "bg-amber-100 text-amber-700 border border-amber-200",
  "Terjadwal": "bg-emerald-100 text-emerald-700 border border-emerald-200",
};

export const ADHOC_STATUS_STYLE: Record<string, string> = {
  "Pending": "bg-zinc-100 text-zinc-700 border border-zinc-200",
  "Proses": "bg-blue-100 text-blue-700 border border-blue-200",
  "Selesai": "bg-emerald-100 text-emerald-700 border border-emerald-200",
};
