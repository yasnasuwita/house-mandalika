function toBasicDate(dateStr: string): string {
  return dateStr.replaceAll("-", "");
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * Builds a Google Calendar "quick add" link for an all-day event.
 * Opening it lets each person add the event (with their own reminder
 * settings) to their own Google Calendar — reminders then push to their
 * phone via the Google Calendar app, no OAuth setup required.
 */
export function buildGoogleCalendarUrl(opts: {
  title: string;
  date: string; // YYYY-MM-DD
  details?: string;
}): string {
  const start = toBasicDate(opts.date);
  const end = toBasicDate(addDays(opts.date, 1));
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: opts.title,
    dates: `${start}/${end}`,
    details: opts.details ?? "Dari Casa de Mandalika",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
