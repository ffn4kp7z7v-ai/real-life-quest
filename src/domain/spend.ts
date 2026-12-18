// Ausgaben und Belege: einmalige Zahlungen (bezahlte Rechnungen, Kaeufe mit Garantie)
// mit Kategorie, Quittung und Uebersicht.
import type { Series } from './series';
import type { Task } from './types';

export type SpendCat = 'essen' | 'freizeit' | 'hobby' | 'job' | 'haushalt' | 'sonstiges';

export const CATS: { id: SpendCat; label: string; emoji: string; color: string }[] = [
  { id: 'essen', label: 'Essen', emoji: '🍎', color: '#e0703a' },
  { id: 'freizeit', label: 'Freizeit', emoji: '🎡', color: '#4f78b0' },
  { id: 'hobby', label: 'Hobby', emoji: '🎨', color: '#9a6ac8' },
  { id: 'job', label: 'Job', emoji: '💼', color: '#3f8a6a' },
  { id: 'haushalt', label: 'Haushalt', emoji: '🏠', color: '#c9a23a' },
  { id: 'sonstiges', label: 'Sonstiges', emoji: '📦', color: '#8a8f96' },
];

export function catOf(id: SpendCat | undefined) {
  return CATS.find((c) => c.id === id) ?? CATS[CATS.length - 1];
}

const WORDS: [SpendCat, RegExp][] = [
  ['essen', /supermarkt|lebensmittel|bäcker|baecker|metzger|restaurant|pizza|imbiss|café|cafe|essen|getränk|rewe|edeka|lidl|aldi|netto|penny|kaufland/i],
  ['job', /büro|buero|arbeit|fortbildung|seminar|fachbuch|druckerpatrone|bewerbung|dienst|firma/i],
  ['freizeit', /kino|konzert|urlaub|reise|hotel|ticket|eintritt|zoo|museum|freizeitpark|schwimmbad|ausflug/i],
  ['hobby', /garten|baumarkt|bastel|wolle|angel|fahrrad|kamera|musik|gitarre|sport|fitness|spiel|lego/i],
  ['haushalt', /strom|gas|wasser|miete|waschmaschine|kühlschrank|kuehlschrank|staubsauger|möbel|moebel|toaster|handwerker|reparatur|versicherung|müll|muell/i],
];

/** Kategorie aus Titel/Laden raten – nur ein Vorschlag, man kann sie aendern */
export function guessCat(text: string): SpendCat | undefined {
  return WORDS.find(([, re]) => re.test(text))?.[0];
}

/** Ein Eintrag in der Belege-Liste */
export interface Receipt {
  key: string;
  title: string;
  /** bezahlt / gekauft am (oder angelegt, wenn noch offen) */
  date: number;
  amount?: number;
  cat?: SpendCat;
  /** noch nicht bedient */
  open: boolean;
  taskId?: string;
  seriesId?: string;
  /** Garantie bis YYYY-MM-DD */
  warrantyUntil?: string;
  /** Kunden-ID der Figur */
  customerId: string;
}

/** Alle einmaligen Zahlungen: Rechnungen/Kunden mit Betrag (keine Stammkunden, keine Uebungen) und Garantie-Kaeufe */
export function receiptsOf(tasks: Task[], series: Series[]): Receipt[] {
  const out: Receipt[] = [];
  for (const t of tasks) {
    if (t.seriesKey || t.source.startsWith('tutorial')) continue;
    if (t.amount === undefined && t.kind !== 'rechnung') continue;
    out.push({
      key: `t:${t.id}`,
      title: t.title,
      date: t.completedAt ?? t.createdAt,
      amount: t.amount,
      cat: t.category,
      open: t.status !== 'erledigt',
      taskId: t.id,
      customerId: t.customerId,
    });
  }
  for (const s of series) {
    const w = s.warranty;
    if (!w) continue;
    const [y, m, d] = (w.purchased ?? '').split('-').map(Number);
    out.push({
      key: `s:${s.id}`,
      title: w.store ? `${w.item} (${w.store})` : w.item,
      date: w.purchased ? new Date(y, m - 1, d).getTime() : s.createdAt,
      amount: w.price,
      cat: w.category,
      open: false,
      seriesId: s.id,
      warrantyUntil: w.until,
      customerId: s.customerId,
    });
  }
  return out.sort((a, b) => b.date - a.date);
}

export type Period = 'monat' | 'jahr' | 'alles';

export function inPeriod(ts: number, period: Period, now: number): boolean {
  if (period === 'alles') return true;
  const a = new Date(ts);
  const b = new Date(now);
  return a.getFullYear() === b.getFullYear() && (period === 'jahr' || a.getMonth() === b.getMonth());
}

/** Summen je Kategorie (nur bezahlte Eintraege mit Betrag) */
export function sumByCat(list: Receipt[], period: Period, now: number): { cat: SpendCat; sum: number; count: number }[] {
  const map = new Map<SpendCat, { sum: number; count: number }>();
  for (const r of list) {
    if (r.open || r.amount === undefined || !inPeriod(r.date, period, now)) continue;
    const c = r.cat ?? 'sonstiges';
    const e = map.get(c) ?? { sum: 0, count: 0 };
    map.set(c, { sum: e.sum + r.amount, count: e.count + 1 });
  }
  return CATS.filter((c) => map.has(c.id)).map((c) => ({ cat: c.id, ...map.get(c.id)! })).sort((a, b) => b.sum - a.sum);
}

export function euro(n: number): string {
  return `${n.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.')} €`;
}
