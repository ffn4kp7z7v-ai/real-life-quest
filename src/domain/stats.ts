// Zahlen fuer den Statistik-Notizzettel: Fixkosten, Ausgaben, offene Rechnungen, Erledigtes.
import { DAY } from './logic';
import type { Task } from './types';
import { occurrencesOf, type Series } from './series';
import { receiptsOf, sumByCat, type SpendCat } from './spend';

export interface FixCost {
  seriesId: string;
  name: string;
  /** auf einen Monat umgerechnet */
  monthly: number;
  cancelled: boolean;
}

/** Wie oft im Monat kommt dieser Stammkunde (im Schnitt)? */
export function perMonth(s: Series, now: number): number {
  const r = s.rule;
  if (!r) return occurrencesOf(s, now, now + 365 * DAY).length / 12;
  switch (r.freq) {
    case 'taeglich':
      return 30.4;
    case 'arbeitstage':
      return 21.7;
    case 'woechentlich':
      return ((r.weekdays?.length || 1) * 52) / 12 / (r.every ?? 1);
    case 'monatlich':
      return 1;
    case 'jaehrlich':
      return 1 / 12;
  }
}

export function fixCosts(series: Series[], now: number): FixCost[] {
  return series
    .filter((s) => !s.warranty && s.contract?.amount !== undefined)
    .map((s) => ({
      seriesId: s.id,
      name: s.contract!.provider || s.title || s.name,
      monthly: s.contract!.amount! * perMonth(s, now),
      cancelled: !!s.contract!.cancelledAt,
    }))
    .sort((a, b) => b.monthly - a.monthly);
}

export interface Stats {
  fix: FixCost[];
  fixMonth: number;
  saved: number;
  spend: { cat: SpendCat; sum: number; count: number }[];
  spendMonth: number;
  openBills: number;
  openSum: number;
  doneWeek: number;
  doneTotal: number;
}

export function statsOf(tasks: Task[], series: Series[], now: number): Stats {
  const fix = fixCosts(series, now);
  const spend = sumByCat(receiptsOf(tasks, series), 'monat', now);
  const real = tasks.filter((t) => !t.source.startsWith('tutorial'));
  const open = real.filter((t) => t.status !== 'erledigt' && t.amount !== undefined);
  return {
    fix,
    fixMonth: fix.filter((f) => !f.cancelled).reduce((a, f) => a + f.monthly, 0),
    saved: fix.filter((f) => f.cancelled).reduce((a, f) => a + f.monthly, 0),
    spend,
    spendMonth: spend.reduce((a, c) => a + c.sum, 0),
    openBills: open.length,
    openSum: open.reduce((a, t) => a + (t.amount ?? 0), 0),
    doneWeek: real.filter((t) => t.status === 'erledigt' && (t.completedAt ?? 0) > now - 7 * DAY).length,
    doneTotal: real.filter((t) => t.status === 'erledigt').length,
  };
}
