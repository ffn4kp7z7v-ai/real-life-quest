import { db } from './db';
import { freeSlot, itemOf } from '../domain/deco';

/** Kauft ein Deko-Teil und stellt es auf den naechsten freien Platz. */
export async function buyDeco(itemId: string, balance: number): Promise<'ok' | 'zu-teuer' | 'kein-platz'> {
  const item = itemOf(itemId);
  if (!item) return 'kein-platz';
  if (balance < item.price) return 'zu-teuer';
  return db.transaction('rw', db.deco, async () => {
    const slot = freeSlot(item.kind, await db.deco.toArray());
    if (!slot) return 'kein-platz' as const;
    await db.deco.add({ id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`, itemId, slot, price: item.price, boughtAt: Date.now() });
    return 'ok' as const;
  });
}

/** Raeumt ein Teil weg – die Muenzen kommen zurueck ins Glas. */
export async function removeDeco(id: string): Promise<void> {
  await db.deco.delete(id);
}
