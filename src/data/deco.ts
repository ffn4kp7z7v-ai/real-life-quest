import { db } from './db';
import { itemOf } from '../domain/deco';

/** Kauft ein Deko-Teil und stellt es auf den angegebenen freien Platz. */
export async function buyDeco(itemId: string, balance: number, slot: string | undefined): Promise<'ok' | 'zu-teuer' | 'kein-platz'> {
  const item = itemOf(itemId);
  if (!item || !slot) return 'kein-platz';
  if (balance < item.price) return 'zu-teuer';
  await db.deco.add({ id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`, itemId, slot, price: item.price, boughtAt: Date.now() });
  return 'ok';
}

/** Stellt ein gekauftes Teil auf einen anderen Platz. */
export async function moveDeco(id: string, slot: string): Promise<void> {
  await db.deco.update(id, { slot });
}

/** Raeumt ein Teil weg – die Muenzen kommen zurueck ins Glas. */
export async function removeDeco(id: string): Promise<void> {
  await db.deco.delete(id);
}
