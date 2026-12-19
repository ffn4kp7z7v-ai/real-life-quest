// Belohnungen: Auszeichnungen (alles, was man zum ersten Mal schafft) und Wochen-Aufgaben.
// Vergebene Belohnungen werden als erledigter Eintrag mit Muenzen gespeichert (source "bonus:<id>").
import { BASE_COINS, DAY, streak } from './logic';
import type { Task } from './types';
import type { Series } from './series';

export interface Ctx {
  /** echte Kunden (ohne Tutorial und ohne Belohnungs-Eintraege) */
  tasks: Task[];
  series: Series[];
  /** Kunden-IDs mit Fotos (auch "garantie:<id>" / Belege) */
  photoIds: Set<string>;
  now: number;
}

export interface Badge {
  id: string;
  emoji: string;
  name: string;
  /** was man dafuer tun muss (auch fuer gesperrte Abzeichen sichtbar) */
  hint: string;
  coins: number;
  /** wird bei jeder Aenderung geprueft; ohne check: nur per Ereignis vergeben */
  check?: (c: Ctx) => boolean;
  /** schaltet ein besonderes Deko-Teil frei */
  unlocks?: string;
}

const done = (c: Ctx) => c.tasks.filter((t) => t.status === 'erledigt');
const isBill = (t: Task) => t.kind === 'rechnung' || t.amount !== undefined;

export const BADGES: Badge[] = [
  { id: 'erster-kunde', emoji: '🚪', name: 'Laden eröffnet', hint: 'Lege deinen ersten eigenen Kunden an', coins: 10, check: (c) => c.tasks.length > 0 },
  { id: 'erstes-foto', emoji: '📷', name: 'Fotograf', hint: 'Mach aus einem Brief-Foto einen Kunden', coins: 15, check: (c) => c.tasks.some((t) => t.source === 'photo') },
  { id: 'erste-rechnung', emoji: '💶', name: 'Erste Rechnung bezahlt', hint: 'Bediene einen Kunden mit Rechnung', coins: 10, check: (c) => done(c).some(isBill) },
  { id: 'erster-stammkunde', emoji: '🔁', name: 'Stammkundschaft', hint: 'Lege einen wiederkehrenden Kunden an', coins: 10, check: (c) => c.series.some((s) => !!(s.rule || s.title) && !s.warranty) },
  { id: 'muellkalender', emoji: '🗑', name: 'Tonnen-Profi', hint: 'Richte den Abfallkalender ein', coins: 10, check: (c) => c.series.some((s) => !s.rule && !s.title && !s.warranty) },
  { id: 'erstes-abo', emoji: '📄', name: 'Abo im Blick', hint: 'Trag ein Abo oder einen Vertrag ein', coins: 10, check: (c) => c.series.some((s) => !!s.contract && !s.warranty) },
  { id: 'erste-garantie', emoji: '🧾', name: 'Garantie-Wächter', hint: 'Lade eine Quittung mit Garantie hoch', coins: 15, check: (c) => c.series.some((s) => !!s.warranty) },
  {
    id: 'erster-beleg', emoji: '📎', name: 'Belege-Sammler', hint: 'Häng ein Quittungs-Foto an eine Zahlung', coins: 10,
    check: (c) => c.tasks.some((t) => isBill(t) && t.source !== 'photo' && c.photoIds.has(t.id)),
  },
  { id: 'abo-gekuendigt', emoji: '✂️', name: 'Kündigungs-Held', hint: 'Kündige dein erstes Abo', coins: 30, unlocks: 'pokal', check: (c) => c.series.some((s) => !!s.contract?.cancelledAt) },
  { id: 'erste-mail', emoji: '📬', name: 'Post erledigt', hint: 'Lass eine E-Mail als Kunden ans Fenster kommen', coins: 15, check: (c) => c.tasks.some((t) => t.source === 'email') },
  { id: 'vorlage', emoji: '✉️', name: 'Briefeschreiber', hint: 'Nutze zum ersten Mal eine Brief-Vorlage', coins: 10 },
  { id: 'wochen-kunde', emoji: '🌅', name: 'Wochenplaner', hint: 'Schaffe alle 3 Vorschläge des Wochen-Kunden', coins: 20 },
  { id: 'zehn', emoji: '⭐', name: '10 Kunden bedient', hint: 'Bediene 10 Kunden', coins: 20, check: (c) => done(c).length >= 10 },
  { id: 'fuenfzig', emoji: '🌟', name: '50 Kunden bedient', hint: 'Bediene 50 Kunden', coins: 50, check: (c) => done(c).length >= 50 },
  {
    id: 'serie7', emoji: '🔥', name: 'Eine Woche am Stück', hint: 'Bediene 7 Tage hintereinander jeden Tag jemanden', coins: 30, unlocks: 'medaille',
    check: (c) => streak(done(c).map((t) => t.completedAt ?? 0), c.now) >= 7,
  },
  { id: 'wochenheld', emoji: '🏆', name: 'Wochen-Held', hint: 'Schaffe alle 3 Wochen-Aufgaben einer Woche', coins: 20, unlocks: 'urkunde' },
];

export function badgeOf(id: string): Badge | undefined {
  return BADGES.find((b) => b.id === id);
}

/** Ist dieser Eintrag eine Belohnung (Startgeld, Abzeichen, Wochen-Aufgabe)? */
export function isBonus(t: Task): boolean {
  return t.source === 'tutorial:bonus' || t.source.startsWith('bonus:') || t.source.startsWith('quest:') || t.source.startsWith('plan:');
}

/** Montag 0:00 der Woche */
export function weekStart(now: number): number {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

/** z. B. "2026-12-14" (Montag der Woche) */
export function weekKey(now: number): string {
  const d = new Date(weekStart(now));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export interface Quest {
  id: string;
  emoji: string;
  text: string;
  goal: number;
  coins: number;
  count: (c: Ctx, from: number) => number;
}

const doneSince = (c: Ctx, from: number) => done(c).filter((t) => (t.completedAt ?? 0) >= from);

export const QUESTS: Quest[] = [
  { id: 'bedienen', emoji: '🛎', text: 'Bediene 5 Kunden', goal: 5, coins: 15, count: (c, f) => doneSince(c, f).length },
  { id: 'rechnungen', emoji: '💶', text: 'Bezahle 3 Rechnungen', goal: 3, coins: 15, count: (c, f) => doneSince(c, f).filter(isBill).length },
  { id: 'fotos', emoji: '📷', text: 'Mach 2 Briefe per Foto zu Kunden', goal: 2, coins: 15, count: (c, f) => c.tasks.filter((t) => t.source === 'photo' && t.createdAt >= f).length },
  {
    id: 'frueh', emoji: '😌', text: 'Bediene 3 Kunden, solange sie entspannt sind', goal: 3, coins: 15,
    count: (c, f) => doneSince(c, f).filter((t) => (t.coinsEarned ?? 0) >= Math.round(BASE_COINS[t.effort] * 1.5)).length,
  },
  { id: 'belege', emoji: '📎', text: 'Häng 1 Quittung an eine Zahlung', goal: 1, coins: 15, count: (c, f) => c.tasks.filter((t) => isBill(t) && t.updatedAt >= f && c.photoIds.has(t.id)).length },
  { id: 'kuehl', emoji: '🧊', text: 'Bediene 2 Kunden, die schon mal weg waren', goal: 2, coins: 15, count: (c, f) => doneSince(c, f).filter((t) => t.snoozeCount > 0).length },
];

/** Die 3 Aufgaben dieser Woche (jede Woche andere) */
export function questsOfWeek(now: number): Quest[] {
  const n = Math.floor(weekStart(now) / (7 * DAY));
  return [0, 1, 2].map((i) => QUESTS[(n + i * 2) % QUESTS.length]);
}

export interface QuestState {
  quest: Quest;
  progress: number;
  done: boolean;
}

export function questStates(c: Ctx): QuestState[] {
  const from = weekStart(c.now);
  return questsOfWeek(c.now).map((q) => {
    const p = q.count(c, from);
    return { quest: q, progress: Math.min(p, q.goal), done: p >= q.goal };
  });
}

/** Was ist neu verdient (noch nicht als Belohnung gespeichert)? */
export interface Earned {
  source: string;
  title: string;
  coins: number;
  emoji: string;
  badge?: Badge;
}

export function newlyEarned(c: Ctx, owned: Set<string>): Earned[] {
  const out: Earned[] = [];
  for (const b of BADGES) {
    if (b.check && !owned.has(`bonus:${b.id}`) && b.check(c)) out.push({ source: `bonus:${b.id}`, title: `🏅 ${b.name}`, coins: b.coins, emoji: b.emoji, badge: b });
  }
  const wk = weekKey(c.now);
  const qs = questStates(c);
  for (const s of qs) {
    const src = `quest:${wk}:${s.quest.id}`;
    if (s.done && !owned.has(src)) out.push({ source: src, title: `📋 Wochen-Aufgabe: ${s.quest.text}`, coins: s.quest.coins, emoji: s.quest.emoji });
  }
  // Wochen-Kunde: alle Vorschlaege geschafft
  for (const t of c.tasks) {
    if (!t.source.startsWith('helper:plan:') || !t.picks?.length) continue;
    const src = `plan:${t.source.slice(12)}`;
    if (owned.has(src)) continue;
    // geloeschte Vorschlaege zaehlen nicht mit – aber mindestens einer muss wirklich erledigt sein
    const picks = t.picks.map((id) => c.tasks.find((y) => y.id === id)).filter((x): x is Task => !!x);
    if (!picks.length || !picks.every((x) => x.status === 'erledigt')) continue;
    out.push({ source: src, title: '🌅 Wochenplan geschafft', coins: 20, emoji: '🌅' });
    if (!owned.has('bonus:wochen-kunde')) {
      const b = badgeOf('wochen-kunde')!;
      out.push({ source: 'bonus:wochen-kunde', title: `🏅 ${b.name}`, coins: b.coins, emoji: b.emoji, badge: b });
    }
  }
  if (qs.every((s) => s.done) && !owned.has('bonus:wochenheld')) {
    const b = badgeOf('wochenheld')!;
    out.push({ source: 'bonus:wochenheld', title: `🏅 ${b.name}`, coins: b.coins, emoji: b.emoji, badge: b });
  }
  return out;
}
