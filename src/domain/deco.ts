// Deko fuer den Laden-Innenraum, gekauft mit verdienten Muenzen.

export type DecoKind = 'haengend' | 'topf' | 'fenster';

export interface DecoItem {
  id: string;
  name: string;
  kind: DecoKind;
  price: number;
}

export const DECO_ITEMS: DecoItem[] = [
  { id: 'hibiskus', name: 'Hibiskus-Blüte zum Aufhängen', kind: 'haengend', price: 20 },
  { id: 'frangipani', name: 'Frangipani-Blüten zum Aufhängen', kind: 'haengend', price: 20 },
  { id: 'orchidee', name: 'Orchideen-Ranke zum Aufhängen', kind: 'haengend', price: 20 },
  { id: 'topfblume', name: 'Kleine Blume im Topf', kind: 'topf', price: 30 },
  { id: 'kaktus', name: 'Kleiner Kaktus im Topf', kind: 'topf', price: 30 },
  { id: 'monstera', name: 'Große Monstera fürs Fenster', kind: 'fenster', price: 50 },
  { id: 'palme', name: 'Große Zimmerpalme fürs Fenster', kind: 'fenster', price: 50 },
];

/** Stellplaetze im Laden je Art */
export const SLOTS: Record<DecoKind, string[]> = {
  haengend: ['h1', 'h2', 'h3'],
  topf: ['t1', 't2'],
  fenster: ['f1'],
};

export const KIND_LABEL: Record<DecoKind, string> = {
  haengend: 'Zum Aufhängen',
  topf: 'Für die Fensterbank',
  fenster: 'Große Pflanze fürs Fenster',
};

export interface PlacedDeco {
  id: string;
  itemId: string;
  slot: string;
  price: number;
  boughtAt: number;
}

export function itemOf(id: string): DecoItem | undefined {
  return DECO_ITEMS.find((i) => i.id === id);
}

export function freeSlot(kind: DecoKind, placed: PlacedDeco[]): string | undefined {
  const used = new Set(placed.map((p) => p.slot));
  return SLOTS[kind].find((s) => !used.has(s));
}
