import { DAY } from './logic';

function startOfDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Ganze Kalendertage zwischen zwei Zeitpunkten */
function dayDiff(target: number, now: number): number {
  return Math.round((startOfDay(target) - startOfDay(now)) / DAY);
}

export function formatDue(dueAt: number | undefined, now: number): string {
  if (dueAt === undefined) return 'ohne Frist';
  const diff = dayDiff(dueAt, now);
  if (diff < -1) return `seit ${-diff} Tagen überfällig`;
  if (diff === -1) return 'seit gestern überfällig';
  if (diff === 0) return 'heute fällig';
  if (diff === 1) return 'morgen fällig';
  if (diff < 14) return `fällig in ${diff} Tagen`;
  return `fällig am ${formatDate(dueAt)}`;
}

export function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString('de-DE', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
  });
}

export function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
}

/** "heute 18:00", "morgen 09:00", "Mi., 17.12. 09:00" */
export function formatMoment(ts: number, now: number): string {
  const diff = dayDiff(ts, now);
  const time = formatTime(ts);
  if (diff === 0) return `heute ${time}`;
  if (diff === 1) return `morgen ${time}`;
  return `${formatDate(ts)} ${time}`;
}

export function formatEuro(amount: number): string {
  return amount.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });
}
