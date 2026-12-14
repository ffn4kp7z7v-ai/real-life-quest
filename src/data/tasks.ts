// Alle Aenderungen an Aufgaben laufen ueber diese Funktionen.
import { reward } from '../domain/logic';
import type { Reward, Task, TaskDraft } from '../domain/types';
import { theme } from '../theme';
import { db } from './db';

function newId(): string {
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/** Waehlt eine Figur, die gerade moeglichst nicht schon ansteht. */
async function pickCustomer(): Promise<string> {
  const active = await db.tasks.where('status').anyOf('wartet', 'weg').toArray();
  const busy = new Set(active.map((t) => t.customerId));
  const free = theme.customers.filter((c) => !busy.has(c.id));
  const pool = free.length ? free : theme.customers;
  return pool[Math.floor(Math.random() * pool.length)].id;
}

function clean(draft: TaskDraft): TaskDraft {
  return {
    title: draft.title.trim(),
    kind: draft.kind,
    effort: draft.effort,
    dueAt: draft.dueAt,
    amount: draft.amount !== undefined && !Number.isNaN(draft.amount) ? draft.amount : undefined,
    note: draft.note?.trim() || undefined,
  };
}

export async function createTask(draft: TaskDraft, source = 'manual'): Promise<Task> {
  const now = Date.now();
  const task: Task = {
    ...clean(draft),
    id: newId(),
    status: 'wartet',
    createdAt: now,
    updatedAt: now,
    snoozeCount: 0,
    customerId: await pickCustomer(),
    source,
  };
  await db.tasks.add(task);
  return task;
}

export async function updateTask(id: string, draft: TaskDraft): Promise<void> {
  const d = clean(draft);
  await db.tasks.update(id, {
    title: d.title,
    kind: d.kind,
    effort: d.effort,
    dueAt: d.dueAt,
    amount: d.amount,
    note: d.note,
    updatedAt: Date.now(),
  });
}

export async function completeTask(id: string): Promise<Reward | undefined> {
  const task = await db.tasks.get(id);
  if (!task) return undefined;
  const now = Date.now();
  const r = reward(task, now);
  await db.tasks.update(id, {
    status: 'erledigt',
    completedAt: now,
    coinsEarned: r.total,
    pinnedAt: undefined,
    returnedAt: undefined,
    snoozedUntil: undefined,
    updatedAt: now,
  });
  return r;
}

export async function snoozeTask(id: string, until: number): Promise<void> {
  const task = await db.tasks.get(id);
  if (!task) return;
  await db.tasks.update(id, {
    status: 'weg',
    snoozedUntil: until,
    snoozeCount: task.snoozeCount + 1,
    pinnedAt: undefined,
    returnedAt: undefined,
    updatedAt: Date.now(),
  });
}

/** Weggeschickten Kunden sofort zurueckholen */
export async function recallTask(id: string): Promise<void> {
  const now = Date.now();
  await db.tasks.update(id, {
    status: 'wartet',
    snoozedUntil: undefined,
    returnedAt: now,
    updatedAt: now,
  });
}

/** Kunden ganz nach vorn ans Fenster holen */
export async function pinTask(id: string): Promise<void> {
  const now = Date.now();
  await db.tasks.update(id, { pinnedAt: now, updatedAt: now });
}

/** Erledigte Aufgabe wieder in die Schlange stellen (Muenzen werden abgezogen) */
export async function reopenTask(id: string): Promise<void> {
  await db.tasks.update(id, {
    status: 'wartet',
    completedAt: undefined,
    coinsEarned: undefined,
    updatedAt: Date.now(),
  });
}

export async function deleteTask(id: string): Promise<void> {
  await db.transaction('rw', db.tasks, db.photos, db.series, async () => {
    const task = await db.tasks.get(id);
    // Geloeschter Stammkunden-Termin soll nicht wiederkommen
    if (task?.seriesKey) {
      const [seriesId] = task.seriesKey.split('|');
      const s = await db.series.get(seriesId);
      if (s) await db.series.update(seriesId, { dismissed: [...s.dismissed, task.seriesKey] });
    }
    await db.photos.where('taskId').equals(id).delete();
    await db.tasks.delete(id);
  });
}

/** Kunden, deren Wegschick-Zeit abgelaufen ist, zurueck in die Schlange stellen. */
export async function wakeReturned(now = Date.now()): Promise<number> {
  const due = await db.tasks
    .where('status')
    .equals('weg')
    .filter((t) => (t.snoozedUntil ?? 0) <= now)
    .toArray();
  await Promise.all(
    due.map((t) =>
      db.tasks.update(t.id, {
        status: 'wartet',
        returnedAt: t.snoozedUntil ?? now,
        snoozedUntil: undefined,
        updatedAt: now,
      }),
    ),
  );
  return due.length;
}
