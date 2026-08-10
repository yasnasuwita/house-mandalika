import type { AgendaEvent } from "./types";

export function occursOn(event: AgendaEvent, forDateStr: string): boolean {
  if (event.recurring_yearly) {
    const e = new Date(event.date + "T00:00:00Z");
    const f = new Date(forDateStr + "T00:00:00Z");
    return e.getUTCMonth() === f.getUTCMonth() && e.getUTCDate() === f.getUTCDate();
  }
  return event.date === forDateStr;
}

export function nextOccurrenceDate(event: AgendaEvent, fromDateStr: string): string {
  if (!event.recurring_yearly) return event.date;
  const from = new Date(fromDateStr + "T00:00:00Z");
  const e = new Date(event.date + "T00:00:00Z");
  const year = from.getUTCFullYear();
  let candidate = new Date(Date.UTC(year, e.getUTCMonth(), e.getUTCDate()));
  if (candidate < from) {
    candidate = new Date(Date.UTC(year + 1, e.getUTCMonth(), e.getUTCDate()));
  }
  return candidate.toISOString().slice(0, 10);
}
