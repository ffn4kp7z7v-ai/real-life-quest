import { DAY } from '../domain/logic';
import {
  appearAt,
  dateKey,
  dueOf,
  expiresAt,
  occurrencesOf,
  occurrenceTitle,
  WARRANTY_LEAD_DAYS,
  type Occurrence,
  type Rule,
  type Series,
  type Warranty,
} from '../domain/series';
import { addPhotos, type PendingPhoto } from './photos';
import type { Task } from '../domain/types';
import { theme } from '../theme';
import { db } from './db';

function newId(): string {
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export async function addSeries(name: string, occurrences: Occurrence[], remindHour = 18): Promise<Series> {
  return saveSeries({ name, occurrences, remindHour, customerId: theme.regular.id });
}

/** Eigener Stammkunde: mit Regel (z. B. jeden Mittwoch) oder festen Terminen */
export async function addCustomSeries(opts: {
  title: string;
  rule?: Rule;
  dates?: string[];
  timing: 'vortag' | 'tag';
  remindHour: number;
  contract?: Series['contract'];
  customerId?: string;
}): Promise<Series> {
  // jeder eigene Stammkunde bekommt ein eigenes Tier
  const used = new Set((await db.series.toArray()).map((s) => s.customerId));
  const pool = theme.customers.filter((c) => !used.has(c.id));
  const pick = (pool.length ? pool : theme.customers)[Math.floor(Math.random() * (pool.length || theme.customers.length))];
  return saveSeries({
    name: opts.title,
    title: opts.title,
    rule: opts.rule,
    occurrences: (opts.dates ?? []).map((date) => ({ date, items: [] })),
    timing: opts.timing,
    remindHour: opts.remindHour,
    customerId: opts.customerId ?? pick.id,
    ...(opts.contract ? { contract: opts.contract } : {}),
  });
}

async function saveSeries(p: Omit<Series, 'id' | 'dismissed' | 'createdAt'>): Promise<Series> {
  const s: Series = {
    ...p,
    id: newId(),
    occurrences: [...p.occurrences].sort((a, b) => a.date.localeCompare(b.date)),
    dismissed: [],
    createdAt: Date.now(),
  };
  await db.series.add(s);
  return s;
}

export async function updateSeries(id: string, patch: Partial<Series>): Promise<void> {
  await db.series.update(id, patch);
}

export async function deleteSeries(id: string): Promise<void> {
  await db.transaction('rw', db.series, db.tasks, db.photos, async () => {
    const open = await db.tasks.filter((t) => t.seriesKey?.startsWith(`${id}|`) === true && t.status !== 'erledigt').toArray();
    await db.tasks.bulkDelete(open.map((t) => t.id));
    await db.photos.where('taskId').equals(receiptKey(id)).delete();
    await db.series.delete(id);
  });
}

/** Unter diesem Schluessel liegt das Quittungsbild eines Garantie-Stammkunden */
export function receiptKey(seriesId: string): string {
  return `garantie:${seriesId}`;
}

/** Garantie eintragen: ein Kunde kommt eine Woche vor Ablauf und bleibt bis zum letzten Tag */
export async function addWarrantySeries(w: Warranty, receipt?: PendingPhoto, customerId?: string): Promise<Series> {
  const [y, m, d] = w.until.split('-').map(Number);
  // eine Woche vorher – laeuft sie frueher ab, kommt der Kunde gleich heute
  const remind = new Date(Math.max(new Date(y, m - 1, d - WARRANTY_LEAD_DAYS, 12).getTime(), Date.now()));
  const untilText = new Date(y, m - 1, d).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const title = `Garantie für ${w.item} läuft am ${untilText} ab`;
  const s = await addCustomSeries({
    title,
    dates: [dateKey(remind.getTime())],
    timing: 'tag',
    remindHour: 10,
    customerId,
  });
  const warranty: Warranty = { ...w, hasReceipt: !!receipt };
  await db.series.update(s.id, { warranty, name: `Garantie: ${w.item}` });
  if (receipt) await addPhotos(receiptKey(s.id), [receipt]);
  return { ...s, warranty, name: `Garantie: ${w.item}` };
}

export interface SyncResult {
  arrived: number;
  /** wer zuletzt angekommen ist (fuer die Meldung) */
  last?: { customerId: string; title: string };
  missed: number;
}

/**
 * Stellt faellige Stammkunden in die Schlange (ab Vorabend) und laesst
 * nicht bediente nach der Abholung still wieder gehen.
 */
export async function syncSeries(now = Date.now()): Promise<SyncResult> {
  let arrived = 0;
  let last: SyncResult['last'];
  let missed = 0;
  await db.transaction('rw', db.series, db.tasks, async () => {
    // 1. Verpasste Termine leise entfernen
    const expired = await db.tasks
      .filter((t) => t.expiresAt !== undefined && t.expiresAt <= now && t.status !== 'erledigt')
      .toArray();
    if (expired.length) {
      await db.tasks.bulkDelete(expired.map((t) => t.id));
      missed = expired.length;
    }
    // 2. Neue Termine ab Vorabend anstellen
    for (const s of await db.series.toArray()) {
      // Garantie-Kunden bleiben bis zum Ablauf: auch einen etwas aelteren Termin noch anstellen
      const back = s.warranty ? (WARRANTY_LEAD_DAYS + 2) * DAY : 2 * DAY;
      for (const o of occurrencesOf(s, now - back, now + 2 * DAY)) {
        if (appearAt(s, o) > now || expiresAt(s, o) <= now) continue;
        const key = `${s.id}|${o.date}`;
        if (s.dismissed.includes(key)) continue;
        if (await db.tasks.where('seriesKey').equals(key).count()) continue;
        const task: Task = {
          id: newId(),
          title: occurrenceTitle(s, o),
          kind: s.contract ? 'rechnung' : s.warranty ? 'frist' : 'termin',
          effort: 'klein',
          dueAt: dueOf(s, o),
          amount: s.contract?.amount,
          note: o.shifted ? `${s.name} – Achtung: Feiertagsverschiebung` : s.name,
          status: 'wartet',
          createdAt: now,
          updatedAt: now,
          snoozeCount: 0,
          customerId: s.customerId,
          source: 'series',
          seriesKey: key,
          expiresAt: expiresAt(s, o),
        };
        await db.tasks.add(task);
        arrived++;
        last = { customerId: s.customerId, title: occurrenceTitle(s, o) };
      }
    }
  });
  return { arrived, missed, last };
}
