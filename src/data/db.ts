import Dexie, { type EntityTable } from 'dexie';
import type { Photo, Task } from '../domain/types';
import type { Series } from '../domain/series';
import type { PlacedDeco } from '../domain/deco';

// Lokale Datenbank im Browser (IndexedDB). Bleibt auf dem Geraet.
export const db = new Dexie('real-life-quest') as Dexie & {
  tasks: EntityTable<Task, 'id'>;
  photos: EntityTable<Photo, 'id'>;
  series: EntityTable<Series, 'id'>;
  deco: EntityTable<PlacedDeco, 'id'>;
};

db.version(1).stores({
  tasks: 'id, status, dueAt, snoozedUntil, completedAt',
});

// Version 2: Fotos (bereits geschwaerzt) zu Kunden
db.version(2).stores({
  tasks: 'id, status, dueAt, snoozedUntil, completedAt',
  photos: 'id, taskId, createdAt',
});

// Version 3: Stammkunden (wiederkehrende Termine wie die Muellabfuhr)
db.version(3).stores({
  tasks: 'id, status, dueAt, snoozedUntil, completedAt, seriesKey',
  photos: 'id, taskId, createdAt',
  series: 'id',
});

// Version 4: Stammkunden-Namen ohne Ortsangabe
db.version(4)
  .stores({
    tasks: 'id, status, dueAt, snoozedUntil, completedAt, seriesKey',
    photos: 'id, taskId, createdAt',
    series: 'id',
  })
  .upgrade((tx) =>
    tx
      .table('series')
      .toCollection()
      .modify((s: { name: string }) => {
        if (s.name.startsWith('Müllabfuhr ')) s.name = 'Müllabfuhr';
      }),
  );

// Version 5: gekaufte Deko im Laden
db.version(5).stores({
  tasks: 'id, status, dueAt, snoozedUntil, completedAt, seriesKey',
  photos: 'id, taskId, createdAt',
  series: 'id',
  deco: 'id, slot',
});

/** Bittet den Browser, die Daten nicht automatisch zu loeschen. */
export async function requestPersistentStorage(): Promise<void> {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) {
      await navigator.storage.persist();
    }
  } catch {
    // nicht ueberall verfuegbar – kein Problem
  }
}
