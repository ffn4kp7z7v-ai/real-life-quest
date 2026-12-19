import type { Scene } from '../theme/types';

// Einrichtung des Ladens: gekaufte Deko und feste Moebel (Kalender, Glas, Zettel)
// stehen auf Plaetzen, die man frei tauschen kann.

/** Bereiche im Laden */
export type Zone = 'decke' | 'wand' | 'bank' | 'fenster' | 'tisch';

/** Art eines Deko-Teils (fuer Shop-Gruppen und Zeichnung) */
export type DecoKind = 'haengend' | 'wandbild' | 'topf' | 'tisch' | 'fenster';

export interface DecoItem {
  id: string;
  name: string;
  kind: DecoKind;
  price: number;
  /** wo es stehen oder haengen darf */
  zones: Zone[];
  /** in welchem Laden es im Deko-Shop angeboten wird */
  scenes: Scene[];
  /** nur mit dieser Auszeichnung zu haben (Geschenk) */
  badge?: string;
}

const HANG: Zone[] = ['decke', 'wand'];
/** kleine Pflanzen: Fensterbank (vor dem Kunden) oder Tisch */
const SMALL: Zone[] = ['bank', 'tisch'];
/** alles Hoehere (Lampen, Figuren) nur auf den Tisch, damit der Kunde sichtbar bleibt */
const TABLE: Zone[] = ['tisch'];
const BIG: Zone[] = ['fenster'];

type Raw = Omit<DecoItem, 'scenes'>;
const J: Raw[] = [
  { id: 'hibiskus', name: 'Hibiskus-Blüte zum Aufhängen', kind: 'haengend', price: 20, zones: HANG },
  { id: 'frangipani', name: 'Frangipani-Blüten zum Aufhängen', kind: 'haengend', price: 20, zones: HANG },
  { id: 'orchidee', name: 'Orchideen-Ranke zum Aufhängen', kind: 'haengend', price: 20, zones: HANG },
  { id: 'farnampel', name: 'Farn in der Kokos-Ampel', kind: 'haengend', price: 25, zones: HANG },
  { id: 'philodendron', name: 'Philodendron-Ranke', kind: 'haengend', price: 25, zones: HANG },
  { id: 'tillandsie', name: 'Luftpflanzen-Kugel', kind: 'haengend', price: 20, zones: HANG },
  { id: 'windspiel', name: 'Muschel-Windspiel', kind: 'haengend', price: 25, zones: HANG },
  { id: 'lichterkette', name: 'Lichterkette', kind: 'haengend', price: 25, zones: ['decke'] },
  { id: 'bild', name: 'Bild: Sonnenuntergang', kind: 'wandbild', price: 40, zones: ['wand'] },
  { id: 'surfbrett', name: 'Kleines Surfbrett', kind: 'wandbild', price: 60, zones: ['wand'] },
  { id: 'maske', name: 'Geschnitzte Holzmaske', kind: 'wandbild', price: 40, zones: ['wand'] },
  { id: 'ukulele', name: 'Ukulele', kind: 'wandbild', price: 45, zones: ['wand'] },
  { id: 'topfblume', name: 'Kleine Blume im Topf', kind: 'topf', price: 30, zones: SMALL },
  { id: 'kaktus', name: 'Kleiner Kaktus im Topf', kind: 'topf', price: 30, zones: SMALL },
  { id: 'bromelie', name: 'Bromelie', kind: 'topf', price: 30, zones: SMALL },
  { id: 'gluecksbambus', name: 'Glücksbambus im Glas', kind: 'topf', price: 25, zones: SMALL },
  { id: 'sukkulenten', name: 'Sukkulenten-Schale', kind: 'topf', price: 25, zones: SMALL },
  { id: 'laterne', name: 'Laterne mit Kerze', kind: 'tisch', price: 30, zones: TABLE },
  { id: 'kokosnuss', name: 'Kokosnuss mit Strohhalm', kind: 'tisch', price: 20, zones: TABLE },
  { id: 'tiki', name: 'Tiki-Figur', kind: 'tisch', price: 35, zones: TABLE },
  { id: 'monstera', name: 'Große Monstera', kind: 'fenster', price: 50, zones: BIG },
  { id: 'palme', name: 'Große Zimmerpalme', kind: 'fenster', price: 50, zones: BIG },
  { id: 'bananenstaude', name: 'Bananenstaude', kind: 'fenster', price: 55, zones: BIG },
  { id: 'strelitzie', name: 'Paradiesvogelblume', kind: 'fenster', price: 55, zones: BIG },
];
const CY: Raw[] = [
  { id: 'neonroehre', name: 'Neon-Röhre', kind: 'haengend', price: 25, zones: HANG },
  { id: 'kabel', name: 'LED-Kabelgewirr', kind: 'haengend', price: 20, zones: HANG },
  { id: 'ledampel', name: 'LED-Blumenampel', kind: 'haengend', price: 25, zones: HANG },
  { id: 'leuchtranke', name: 'Leuchtranke', kind: 'haengend', price: 25, zones: HANG },
  { id: 'holoqualle', name: 'Hologramm-Qualle', kind: 'haengend', price: 30, zones: HANG },
  { id: 'neonherz', name: 'Neon-Herz', kind: 'wandbild', price: 30, zones: ['wand'] },
  { id: 'offen', name: 'Neon-Schild „OFFEN“', kind: 'wandbild', price: 40, zones: ['wand'] },
  { id: 'monitor', name: 'Wand-Monitor mit Code', kind: 'wandbild', price: 60, zones: ['wand'] },
  { id: 'neonkatze', name: 'Neon-Katze', kind: 'wandbild', price: 40, zones: ['wand'] },
  { id: 'graffiti', name: 'Graffiti-Panel', kind: 'wandbild', price: 45, zones: ['wand'] },
  { id: 'holopflanze', name: 'Hologramm-Pflanze', kind: 'topf', price: 30, zones: SMALL },
  { id: 'pixelkaktus', name: 'Pixel-Kaktus', kind: 'topf', price: 25, zones: SMALL },
  { id: 'leuchtpilze', name: 'Leuchtpilze im Glas', kind: 'topf', price: 30, zones: SMALL },
  { id: 'ledbonsai', name: 'LED-Bonsai', kind: 'topf', price: 35, zones: SMALL },
  { id: 'lavalampe', name: 'Neon-Lavalampe', kind: 'tisch', price: 30, zones: TABLE },
  { id: 'winkekatze', name: 'Winke-Robokatze', kind: 'tisch', price: 35, zones: TABLE },
  { id: 'arcade', name: 'Mini-Arcade', kind: 'tisch', price: 40, zones: TABLE },
  { id: 'holobaum', name: 'Großer Hologramm-Baum', kind: 'fenster', price: 50, zones: BIG },
  { id: 'neonpalme', name: 'Neon-Palme', kind: 'fenster', price: 50, zones: BIG },
  { id: 'neonbambus', name: 'Neon-Bambus', kind: 'fenster', price: 55, zones: BIG },
];
const CI: Raw[] = [
  { id: 'blumenampel', name: 'Blumenampel', kind: 'haengend', price: 20, zones: HANG },
  { id: 'efeu', name: 'Efeu-Ranke', kind: 'haengend', price: 20, zones: HANG },
  { id: 'gruenlilie', name: 'Grünlilie in der Ampel', kind: 'haengend', price: 25, zones: HANG },
  { id: 'makramee', name: 'Makramee-Ampel mit Farn', kind: 'haengend', price: 25, zones: HANG },
  { id: 'erbsenranke', name: 'Erbsenranke', kind: 'haengend', price: 25, zones: HANG },
  { id: 'gluehbirne', name: 'Industrie-Lampe', kind: 'haengend', price: 25, zones: ['decke'] },
  { id: 'gemaelde_skyline', name: 'Gemälde: Skyline im Abendrot', kind: 'wandbild', price: 40, zones: ['wand'] },
  { id: 'gemaelde_blumen', name: 'Gemälde: Blumenstillleben', kind: 'wandbild', price: 40, zones: ['wand'] },
  { id: 'gemaelde_abstrakt', name: 'Gemälde: Abstrakte Formen', kind: 'wandbild', price: 45, zones: ['wand'] },
  { id: 'wanduhr', name: 'Bahnhofsuhr', kind: 'wandbild', price: 35, zones: ['wand'] },
  { id: 'skateboard', name: 'Skateboard', kind: 'wandbild', price: 50, zones: ['wand'] },
  { id: 'eistuete', name: 'Leuchtreklame: Eistüte', kind: 'wandbild', price: 45, zones: ['wand'] },
  { id: 'ubahnplan', name: 'U-Bahn-Plan', kind: 'wandbild', price: 35, zones: ['wand'] },
  { id: 'geranie', name: 'Geranien im Kasten', kind: 'topf', price: 30, zones: SMALL },
  { id: 'kraeuter', name: 'Kräutertopf', kind: 'topf', price: 25, zones: SMALL },
  { id: 'tulpen', name: 'Tulpen im Glas', kind: 'topf', price: 25, zones: SMALL },
  { id: 'tassenkaktus', name: 'Kaktus in der Kaffeetasse', kind: 'topf', price: 20, zones: SMALL },
  { id: 'zitronenbaum', name: 'Zitronenbäumchen', kind: 'topf', price: 35, zones: SMALL },
  { id: 'tischlampe', name: 'Tischlampe', kind: 'tisch', price: 35, zones: TABLE },
  { id: 'radio', name: 'Altes Radio', kind: 'tisch', price: 40, zones: TABLE },
  { id: 'espresso', name: 'Espressokanne', kind: 'tisch', price: 25, zones: TABLE },
  { id: 'ficus', name: 'Großer Ficus', kind: 'fenster', price: 50, zones: BIG },
  { id: 'stehlampe', name: 'Stehlampe', kind: 'fenster', price: 50, zones: BIG },
  { id: 'olivenbaum', name: 'Olivenbaum', kind: 'fenster', price: 55, zones: BIG },
  { id: 'bogenhanf', name: 'Bogenhanf', kind: 'fenster', price: 45, zones: BIG },
];
const FA: Raw[] = [
  { id: 'kraeuterbund', name: 'Getrocknete Kräuter', kind: 'haengend', price: 20, zones: HANG },
  { id: 'knoblauch', name: 'Knoblauchzopf', kind: 'haengend', price: 20, zones: HANG },
  { id: 'blumenkorb', name: 'Hängekorb mit Geranien', kind: 'haengend', price: 25, zones: HANG },
  { id: 'maiskolben', name: 'Bunte Maiskolben', kind: 'haengend', price: 20, zones: HANG },
  { id: 'hopfen', name: 'Hopfenranke', kind: 'haengend', price: 25, zones: HANG },
  { id: 'stalllaterne', name: 'Stall-Laterne', kind: 'haengend', price: 25, zones: ['decke'] },
  { id: 'hufeisen', name: 'Glücks-Hufeisen', kind: 'wandbild', price: 30, zones: ['wand'] },
  { id: 'heugabel', name: 'Heugabel und Rechen', kind: 'wandbild', price: 35, zones: ['wand'] },
  { id: 'kuhbild', name: 'Bild: Kuh auf der Weide', kind: 'wandbild', price: 40, zones: ['wand'] },
  { id: 'eierschild', name: 'Schild „Frische Eier“', kind: 'wandbild', price: 30, zones: ['wand'] },
  { id: 'kreidetafel', name: 'Kreidetafel mit Angeboten', kind: 'wandbild', price: 35, zones: ['wand'] },
  { id: 'kuckucksuhr', name: 'Kuckucksuhr', kind: 'wandbild', price: 50, zones: ['wand'] },
  { id: 'tomate', name: 'Tomatenpflanze', kind: 'topf', price: 30, zones: SMALL },
  { id: 'erdbeere', name: 'Erdbeeren im Topf', kind: 'topf', price: 30, zones: SMALL },
  { id: 'lavendel', name: 'Lavendel', kind: 'topf', price: 25, zones: SMALL },
  { id: 'radieschen', name: 'Radieschen-Kiste', kind: 'topf', price: 20, zones: SMALL },
  { id: 'giesskanne', name: 'Gießkanne mit Blumen', kind: 'topf', price: 30, zones: SMALL },
  { id: 'eierkorb', name: 'Korb mit Eiern', kind: 'tisch', price: 25, zones: TABLE },
  { id: 'milchkanne', name: 'Milchkanne', kind: 'tisch', price: 30, zones: TABLE },
  { id: 'honig', name: 'Honigglas mit Biene', kind: 'tisch', price: 25, zones: TABLE },
  { id: 'apfelkiste', name: 'Apfelkiste', kind: 'tisch', price: 30, zones: TABLE },
  { id: 'kuerbis', name: 'Kürbis', kind: 'tisch', price: 25, zones: TABLE },
  { id: 'brot', name: 'Bauernbrot', kind: 'tisch', price: 20, zones: TABLE },
  { id: 'marmelade', name: 'Hausgemachte Marmelade', kind: 'tisch', price: 25, zones: TABLE },
  { id: 'sonnenblumen', name: 'Sonnenblumen im Eimer', kind: 'fenster', price: 50, zones: BIG },
  { id: 'mais', name: 'Maisstauden im Fass', kind: 'fenster', price: 50, zones: BIG },
  { id: 'apfelbaum', name: 'Apfelbäumchen', kind: 'fenster', price: 55, zones: BIG },
  { id: 'vogelscheuche', name: 'Vogelscheuche', kind: 'fenster', price: 55, zones: BIG },
];

export const DECO_ITEMS: DecoItem[] = [
  ...J.map((i) => ({ ...i, scenes: ['jungle'] as Scene[] })),
  ...CY.map((i) => ({ ...i, scenes: ['cyber'] as Scene[] })),
  ...CI.map((i) => ({ ...i, scenes: ['city'] as Scene[] })),
  ...FA.map((i) => ({ ...i, scenes: ['farm'] as Scene[] })),
  // Belohnungen: in jedem Laden, gratis, sobald man die Auszeichnung hat
  ...[
    { id: 'pokal', name: 'Pokal „Kündigungs-Held“', kind: 'tisch' as DecoKind, price: 0, zones: TABLE, badge: 'abo-gekuendigt' },
    { id: 'medaille', name: 'Medaille „Eine Woche am Stück“', kind: 'haengend' as DecoKind, price: 0, zones: HANG, badge: 'serie7' },
    { id: 'urkunde', name: 'Urkunde „Wochen-Held“', kind: 'wandbild' as DecoKind, price: 0, zones: ['wand' as Zone], badge: 'wochenheld' },
  ].map((i) => ({ ...i, scenes: ['jungle', 'cyber', 'city', 'farm'] as Scene[] })),
];

/** Jeder Laden hat seine eigene Einrichtung: nur Deko, die zu diesem Laden gehoert */
export function decoOfScene<T extends { itemId: string }>(deco: T[], scene: Scene): T[] {
  return deco.filter((d) => itemOf(d.itemId)?.scenes.includes(scene));
}

export const KIND_LABEL: Record<DecoKind, string> = {
  haengend: 'Zum Aufhängen (Decke oder Wand)',
  wandbild: 'Für die Wand',
  topf: 'Kleine Pflanzen (Fensterbank oder Tisch)',
  tisch: 'Für den Tisch',
  fenster: 'Groß, links oder rechts auf die Fensterbank',
};

/** Feste Teile, die man nur umstellen (nicht kaufen) kann */
export type Fixture = 'kalender' | 'glas' | 'zettel' | 'notiz';
export const FIXTURES: Record<Fixture, { name: string; zones: Zone[]; home: string }> = {
  kalender: { name: 'Kalender', zones: ['tisch', 'wand'], home: 't1' },
  glas: { name: 'Münzglas', zones: ['tisch'], home: 't2' },
  zettel: { name: 'Zettel', zones: ['tisch', 'wand'], home: 't4' },
  notiz: { name: 'Statistik-Zettel', zones: ['wand', 'tisch'], home: 'wl1' },
};
export const FIXTURE_IDS = Object.keys(FIXTURES) as Fixture[];

export interface Place {
  id: string;
  zone: Zone;
}

/** Alle Plaetze. Auf der Seite der runden Knoepfe gibt es unten an der Wand keinen Platz. */
export function placesFor(buttonSide: 'left' | 'right'): Place[] {
  const wall = (side: 'l' | 'r') => {
    const n = (side === 'l') === (buttonSide === 'left') ? 2 : 3;
    return Array.from({ length: n }, (_, i) => ({ id: `w${side}${i + 1}`, zone: 'wand' as Zone }));
  };
  return [
    ...['c1', 'c2', 'c3', 'c4'].map((id) => ({ id, zone: 'decke' as Zone })),
    ...wall('l'),
    ...wall('r'),
    ...['s1', 's2', 's3'].map((id) => ({ id, zone: 'bank' as Zone })),
    ...['f1', 'f2'].map((id) => ({ id, zone: 'fenster' as Zone })),
    ...['t1', 't2', 't3', 't4'].map((id) => ({ id, zone: 'tisch' as Zone })),
  ];
}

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

/** Alte Platz-Namen (vor dem Einrichten-Modus) */
const LEGACY: Record<string, string> = { h1: 'c1', h2: 'c2', h3: 'c4', t1: 's1', t2: 's3' };

/** Etwas, das im Laden steht: gekaufte Deko ("d:<id>") oder ein festes Teil ("x:kalender") */
export interface Thing {
  key: string;
  zones: Zone[];
  want?: string;
}

export function thingsOf(deco: PlacedDeco[], layout: Partial<Record<Fixture, string>>): Thing[] {
  const fx = (f: Fixture) => ({ key: `x:${f}`, zones: FIXTURES[f].zones, want: layout[f] ?? FIXTURES[f].home });
  // Neue feste Teile (noch nie umgestellt) verdraengen keine gekaufte Deko: sie kommen zuletzt
  const late = FIXTURE_IDS.filter((f) => f === 'notiz' && !layout[f]);
  return [
    ...FIXTURE_IDS.filter((f) => !late.includes(f)).map(fx),
    ...[...deco]
      .sort((a, b) => a.boughtAt - b.boughtAt)
      .map((d) => ({ key: `d:${d.id}`, zones: itemOf(d.itemId)?.zones ?? [], want: LEGACY[d.slot] ?? d.slot })),
    ...late.map(fx),
  ];
}

/**
 * Verteilt alles auf die Plaetze: jedes Teil bekommt seinen Wunschplatz, sonst
 * den ersten freien passenden. Ergebnis: Platz -> Teil-Key.
 */
export function arrange(things: Thing[], places: Place[]): Map<string, string> {
  const byPlace = new Map<string, string>();
  const zoneOf = new Map(places.map((p) => [p.id, p.zone]));
  const rest: Thing[] = [];
  for (const t of things) {
    const z = t.want ? zoneOf.get(t.want) : undefined;
    if (t.want && z && t.zones.includes(z) && !byPlace.has(t.want)) byPlace.set(t.want, t.key);
    else rest.push(t);
  }
  for (const t of rest) {
    const free = places.find((p) => t.zones.includes(p.zone) && !byPlace.has(p.id));
    if (free) byPlace.set(free.id, t.key);
  }
  return byPlace;
}

/** Erster freier Platz fuer ein neues Teil */
export function freePlace(zones: Zone[], taken: Map<string, string>, places: Place[]): string | undefined {
  // bevorzugt in der Reihenfolge der erlaubten Bereiche
  for (const z of zones) {
    const p = places.find((x) => x.zone === z && !taken.has(x.id));
    if (p) return p.id;
  }
  return undefined;
}
