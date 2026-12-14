import Dexie, { type EntityTable } from 'dexie';
import type { Photo, Task } from '../domain/types';

// Lokale Datenbank im Browser (IndexedDB). Bleibt auf dem Geraet.
export const db = new Dexie('real-life-quest') as Dexie & {
  tasks: EntityTable<Task, 'id'>;
  photos: EntityTable<Photo, 'id'>;
};

db.version(1).stores({
  tasks: 'id, status, dueAt, snoozedUntil, completedAt',
});

// Version 2: Fotos (bereits geschwaerzt) zu Kunden
db.version(2).stores({
  tasks: 'id, status, dueAt, snoozedUntil, completedAt',
  photos: 'id, taskId, createdAt',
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
