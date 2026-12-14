import { appearAt, expiresAt, occurrenceTitle, pickupAt, type Occurrence, type Series } from '../domain/series';
import type { Task } from '../domain/types';
import { theme } from '../theme';
import { db } from './db';

function newId(): string {
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export async function addSeries(name: string, occurrences: Occurrence[], remindHour = 18): Promise<Series> {
  const s: Series = {
    id: newId(),
    name,
    occurrences: [...occurrences].sort((a, b) => a.date.localeCompare(b.date)),
    remindHour,
    customerId: theme.regular.id,
    dismissed: [],
    createdAt: Date.now(),
  };
  await db.series.add(s);
  return s;
}

export async function deleteSeries(id: string): Promise<void> {
  await db.transaction('rw', db.series, db.tasks, async () => {
    const open = await db.tasks.filter((t) => t.seriesKey?.startsWith(`${id}|`) === true && t.status !== 'erledigt').toArray();
    await db.tasks.bulkDelete(open.map((t) => t.id));
    await db.series.delete(id);
  });
}

export interface SyncResult {
  arrived: number;
  missed: number;
}

/**
 * Stellt faellige Stammkunden in die Schlange (ab Vorabend) und laesst
 * nicht bediente nach der Abholung still wieder gehen.
 */
export async function syncSeries(now = Date.now()): Promise<SyncResult> {
  let arrived = 0;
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
      for (const o of s.occurrences) {
        if (appearAt(o, s.remindHour) > now || expiresAt(o) <= now) continue;
        const key = `${s.id}|${o.date}`;
        if (s.dismissed.includes(key)) continue;
        if (await db.tasks.where('seriesKey').equals(key).count()) continue;
        const task: Task = {
          id: newId(),
          title: occurrenceTitle(o),
          kind: 'termin',
          effort: 'klein',
          dueAt: pickupAt(o),
          note: o.shifted ? `${s.name} – Achtung: Feiertagsverschiebung` : s.name,
          status: 'wartet',
          createdAt: now,
          updatedAt: now,
          snoozeCount: 0,
          customerId: s.customerId,
          source: 'series',
          seriesKey: key,
          expiresAt: expiresAt(o),
        };
        await db.tasks.add(task);
        arrived++;
      }
    }
  });
  return { arrived, missed };
}
