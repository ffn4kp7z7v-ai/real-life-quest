import type { Photo } from '../domain/types';
import { db } from './db';

export interface PendingPhoto {
  blob: Blob;
  width: number;
  height: number;
}

function newId(): string {
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export async function addPhotos(taskId: string, photos: PendingPhoto[]): Promise<void> {
  const now = Date.now();
  const rows: Photo[] = photos.map((p, i) => ({ ...p, id: newId(), taskId, createdAt: now + i }));
  await db.photos.bulkAdd(rows);
}

export async function deletePhoto(id: string): Promise<void> {
  await db.photos.delete(id);
}

export async function deletePhotosOf(taskId: string): Promise<void> {
  await db.photos.where('taskId').equals(taskId).delete();
}
