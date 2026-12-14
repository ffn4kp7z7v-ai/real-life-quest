// Spielregeln: Geduld, Stimmung, Reihenfolge, Belohnung, Wegschick-Zeiten, Serie.
import type { Effort, Mood, Reward, Task } from './types';

export const HOUR = 60 * 60 * 1000;
export const DAY = 24 * HOUR;

/** Ab so vielen Tagen bis zur Frist ist ein Kunde voellig entspannt. */
const RELAXED_DAYS = 7;

/** Geduld 0..1. Ohne Frist immer volle Geduld, ueberfaellig = 0. */
export function patience(task: Task, now: number): number {
  if (task.dueAt === undefined) return 1;
  const left = task.dueAt - now;
  if (left < 0) return 0;
  return Math.min(1, 0.15 + 0.85 * (left / (RELAXED_DAYS * DAY)));
}

export function mood(task: Task, now: number): Mood {
  if (task.dueAt !== undefined && task.dueAt < now) return 'grummelig';
  const p = patience(task, now);
  if (p > 0.66) return 'entspannt';
  if (p > 0.4) return 'wartet';
  return 'ungeduldig';
}

/** Ist der Kunde gerade in der Schlange (oder schon wieder zurueck)? */
export function isWaiting(task: Task, now: number): boolean {
  return (
    task.status === 'wartet' ||
    (task.status === 'weg' && (task.snoozedUntil ?? 0) <= now)
  );
}

/** Reihenfolge der Schlange: vorgezogene zuerst, dann nach Frist, dann nach Ankunft. */
export function sortQueue(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.pinnedAt || b.pinnedAt) return (b.pinnedAt ?? 0) - (a.pinnedAt ?? 0);
    const da = a.dueAt ?? Infinity;
    const dbb = b.dueAt ?? Infinity;
    if (da !== dbb) return da - dbb;
    return a.createdAt - b.createdAt;
  });
}

export const BASE_COINS: Record<Effort, number> = { klein: 5, mittel: 10, gross: 20 };

/** Trinkgeld-Faktor je Stimmung. Ueberfaellig = weniger, aber nie eine Strafe. */
const TIP_FACTOR: Record<Mood, number> = {
  entspannt: 0.5,
  wartet: 0.3,
  ungeduldig: 0.1,
  grummelig: -0.5,
};

export function reward(task: Task, now: number): Reward {
  const base = BASE_COINS[task.effort];
  const tip = Math.round(base * TIP_FACTOR[mood(task, now)]);
  return { base, tip, total: Math.max(1, base + tip) };
}

export interface SnoozeOption {
  id: string;
  label: string;
  until: number;
}

function at(dayOffset: number, hour: number, now: number): number {
  const d = new Date(now);
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, 0, 0, 0);
  return d.getTime();
}

export function snoozeOptions(now: number): SnoozeOption[] {
  const opts: SnoozeOption[] = [{ id: 'stunde', label: 'In 1 Stunde', until: now + HOUR }];
  const evening = at(0, 18, now);
  if (evening - now > 90 * 60 * 1000) {
    opts.push({ id: 'abend', label: 'Heute Abend', until: evening });
  }
  opts.push(
    { id: 'morgen', label: 'Morgen früh', until: at(1, 9, now) },
    { id: 'dreitage', label: 'In 3 Tagen', until: at(3, 9, now) },
    { id: 'woche', label: 'In 1 Woche', until: at(7, 9, now) },
  );
  return opts;
}

export function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** Tage am Stueck mit mindestens einem bedienten Kunden. Heute zaehlt mit, muss aber noch nicht erfuellt sein. */
export function streak(completedTimes: number[], now: number): number {
  const days = new Set(completedTimes.map(dayKey));
  let count = 0;
  let cursor = now;
  if (!days.has(dayKey(cursor))) cursor -= DAY;
  while (days.has(dayKey(cursor))) {
    count++;
    cursor -= DAY;
  }
  return count;
}

/** Datum aus <input type="date"> (YYYY-MM-DD) -> Ende dieses Tages in lokaler Zeit */
export function endOfDayFromInput(value: string): number | undefined {
  if (!value) return undefined;
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d, 23, 59, 59, 999).getTime();
}

export function inputFromTimestamp(ts: number | undefined): string {
  if (ts === undefined) return '';
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function endOfDay(dayOffset: number, now: number): number {
  const d = new Date(now);
  d.setDate(d.getDate() + dayOffset);
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}
