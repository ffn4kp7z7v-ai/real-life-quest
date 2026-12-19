// Helfer-Kunden: der Wochen-Kunde (Plan fuer die Woche) und der Abo-Check (einmal im Monat).
import { HOUR, DAY } from './logic';
import type { Task } from './types';
import type { Series } from './series';
import { weekKey, weekStart } from './rewards';

export const isHelper = (t: Task) => t.source.startsWith('helper:');

/** Offene echte Kunden (ohne Helfer, Tutorial, Belohnungen) */
function openReal(tasks: Task[]): Task[] {
  return tasks.filter((t) => t.status !== 'erledigt' && !t.seriesKey && !isHelper(t) && !t.source.startsWith('tutorial') && !t.source.startsWith('bonus:'));
}

/** Die 3 wichtigsten: Frist zuerst, dann wer schon oft weggeschickt wurde, dann wer am laengsten wartet */
export function planPicks(tasks: Task[]): Task[] {
  return [...openReal(tasks)]
    .sort((a, b) => {
      const da = a.dueAt ?? Infinity;
      const db = b.dueAt ?? Infinity;
      if (da !== db) return da - db;
      if (a.snoozeCount !== b.snoozeCount) return b.snoozeCount - a.snoozeCount;
      return a.createdAt - b.createdAt;
    })
    .slice(0, 3);
}

/** Soll der Wochen-Kunde jetzt kommen? Liefert die Wochen-Kennung oder undefined. */
export function planDue(tasks: Task[], now: number, planDay: number): string | undefined {
  const wk = weekKey(now);
  if (tasks.some((t) => t.source === `helper:plan:${wk}`)) return undefined;
  const arrive = weekStart(now) + (planDay - 1) * DAY + 8 * HOUR;
  if (now < arrive) return undefined;
  // nur wenn schon vor seiner Ankunft etwas offen war (nicht gleich nach dem ersten Kunden)
  return openReal(tasks).some((t) => t.createdAt < arrive) ? wk : undefined;
}

export function monthKey(now: number): string {
  const d = new Date(now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** Laufende Abos/Vertraege, die man pruefen kann (nicht gekuendigt, keine Miete, keine Garantie) */
export function activeContracts(series: Series[]): Series[] {
  return series.filter((s) => s.contract && !s.contract.cancelledAt && !s.warranty && s.contract.category !== 'Miete');
}

/** Abo-Check: einmal im Monat (ab dem 1., 9 Uhr), wenn es laufende Abos gibt */
export function aboCheckDue(tasks: Task[], series: Series[], now: number): string | undefined {
  const mk = monthKey(now);
  if (tasks.some((t) => t.source === `helper:abo:${mk}`)) return undefined;
  const d = new Date(now);
  const monthStart = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
  // nur Abos, die es schon vor diesem Monat gab
  if (!activeContracts(series).some((s) => s.createdAt < monthStart)) return undefined;
  return d.getHours() >= 9 || d.getDate() > 1 ? mk : undefined;
}

export const WEEKDAY_NAMES = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];


/** Post-Tag mit verbundenem Postfach: der Postbote fragt, ob er nachsehen soll */
export function postDue(tasks: Task[], now: number, mailDay: number, lastCheck: number | undefined): string | undefined {
  const wk = weekKey(now);
  if (tasks.some((t) => t.source === `helper:post:${wk}`)) return undefined;
  const arrive = weekStart(now) + (mailDay - 1) * DAY + 8 * HOUR;
  if (now < arrive || (lastCheck ?? 0) >= arrive) return undefined;
  return wk;
}
