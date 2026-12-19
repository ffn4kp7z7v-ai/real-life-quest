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
    category: draft.category,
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
    category: d.category,
    updatedAt: Date.now(),
  });
}

/** Kategorie einer Ausgabe aendern */
export async function setTaskCategory(id: string, category: Task['category']): Promise<void> {
  await db.tasks.update(id, { category, updatedAt: Date.now() });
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
export async function wakeReturned(now = Date.now()): Promise<{ n: number; mail: number }> {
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
  const mail = due.filter((t) => t.source === 'email' && t.snoozeCount === 0).length;
  return { n: due.length - mail, mail };
}

/** Uebungskunde fuers Tutorial (steht gleich vorn am Fenster) */
export async function addTutorialTask(step: string, title: string, customerId: string): Promise<void> {
  const now = Date.now();
  await db.tasks.add({
    id: newId(),
    title,
    kind: 'sonstiges',
    effort: 'klein',
    status: 'wartet',
    createdAt: now,
    updatedAt: now,
    pinnedAt: now,
    snoozeCount: 0,
    customerId,
    source: `tutorial:${step}`,
  });
}

/** Uebungskunden eines frueheren Durchgangs entfernen (Tutorial nochmal spielen) */
export async function clearPracticeTasks(): Promise<void> {
  const old = await db.tasks.filter((t) => t.source === 'tutorial:hallo' || t.source === 'tutorial:weg').toArray();
  await db.tasks.bulkDelete(old.map((t) => t.id));
}

/** Offene Uebungskunden wegraeumen (Tutorial uebersprungen) */
export async function clearTutorialTasks(): Promise<void> {
  const open = await db.tasks.filter((t) => t.source?.startsWith('tutorial:') === true && t.status !== 'erledigt').toArray();
  await db.tasks.bulkDelete(open.map((t) => t.id));
}

/** Geschenk (z. B. Startgeld): erledigter Eintrag mit Muenzen */
export async function addBonus(title: string, coins: number, source = 'tutorial:bonus'): Promise<void> {
  const now = Date.now();
  await db.tasks.add({
    id: newId(),
    title,
    kind: 'sonstiges',
    effort: 'klein',
    status: 'erledigt',
    createdAt: now,
    updatedAt: now,
    completedAt: now,
    coinsEarned: coins,
    snoozeCount: 0,
    customerId: theme.customers[0].id,
    source,
  });
}

/** Alles loeschen: Kunden, Fotos, Stammkunden, Deko (Einstellungen loescht der Aufrufer) */
export async function resetAll(): Promise<void> {
  await db.transaction('rw', db.tasks, db.photos, db.series, db.deco, async () => {
    await Promise.all([db.tasks.clear(), db.photos.clear(), db.series.clear(), db.deco.clear()]);
  });
}

/** Helfer-Kunde (Wochen-Kunde, Abo-Check) anstellen – er steht gleich vorn am Fenster */
export async function addHelperTask(source: string, title: string, picks?: string[]): Promise<boolean> {
  if (await db.tasks.filter((t) => t.source === source).count()) return false;
  const now = Date.now();
  await db.tasks.add({
    id: newId(),
    title,
    kind: 'sonstiges',
    effort: 'klein',
    status: 'wartet',
    createdAt: now,
    updatedAt: now,
    pinnedAt: now,
    snoozeCount: 0,
    customerId: await pickCustomer(),
    source,
    picks,
  });
  return true;
}

/** Kunden ans Fenster holen (ganz nach vorn) */
export async function pinTasks(ids: string[]): Promise<void> {
  const now = Date.now();
  await Promise.all(ids.map((id, i) => db.tasks.update(id, { pinnedAt: now - i, status: 'wartet', snoozedUntil: undefined })));
}

/** E-Mails in den Briefkasten: sie kommen am Post-Tag als Kunden ans Fenster */
export async function addMailTasks(drafts: (TaskDraft & { extId?: string })[], until: number): Promise<void> {
  const now = Date.now();
  for (const d of drafts) {
    await db.tasks.add({
      ...clean(d),
      id: newId(),
      status: 'weg',
      snoozedUntil: until,
      createdAt: now,
      updatedAt: now,
      snoozeCount: 0,
      customerId: await pickCustomer(),
      source: 'email',
      extId: d.extId,
    });
  }
}

/** Briefkasten jetzt leeren: alle E-Mails sofort ans Fenster */
export async function emptyMailbox(ids: string[]): Promise<void> {
  const now = Date.now();
  await Promise.all(ids.map((id) => db.tasks.update(id, { snoozedUntil: now - 1 })));
}
