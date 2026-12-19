// Zahlen fuer den Statistik-Notizzettel: Fixkosten, Ausgaben, offene Rechnungen, Erledigtes.
import { DAY } from './logic';
import type { Task } from './types';
import { occurrencesOf, type Series } from './series';
import { isBonus, weekStart } from './rewards';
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
  /** Wochenrueckblick (seit Montag) */
  week: { coins: number; added: number; snoozed: number; paid: number };
}

export function statsOf(tasks: Task[], series: Series[], now: number): Stats {
  const fix = fixCosts(series, now);
  const spend = sumByCat(receiptsOf(tasks, series), 'monat', now);
  const real = tasks.filter((t) => !t.source.startsWith('tutorial') && !isBonus(t) && !t.source.startsWith('helper:'));
  const open = real.filter((t) => t.status !== 'erledigt' && t.amount !== undefined);
  return {
    fix,
    fixMonth: fix.filter((f) => !f.cancelled).reduce((a, f) => a + f.monthly, 0),
    saved: fix.filter((f) => f.cancelled).reduce((a, f) => a + f.monthly, 0),
    spend,
    spendMonth: spend.reduce((a, c) => a + c.sum, 0),
    openBills: open.length,
    openSum: open.reduce((a, t) => a + (t.amount ?? 0), 0),
    doneWeek: real.filter((t) => t.status === 'erledigt' && (t.completedAt ?? 0) >= weekStart(now)).length,
    doneTotal: real.filter((t) => t.status === 'erledigt').length,
    week: (() => {
      const from = weekStart(now);
      const doneW = tasks.filter((t) => t.status === 'erledigt' && (t.completedAt ?? 0) >= from && !t.source.startsWith('tutorial'));
      return {
        coins: doneW.reduce((a, t) => a + (t.coinsEarned ?? 0), 0),
        added: real.filter((t) => t.createdAt >= from).length,
        snoozed: real.filter((t) => t.status !== 'erledigt' && t.snoozeCount > 0 && t.updatedAt >= from).length,
        paid: doneW.filter((t) => !isBonus(t) && t.amount !== undefined).reduce((a, t) => a + (t.amount ?? 0), 0),
      };
    })(),
  };
}
