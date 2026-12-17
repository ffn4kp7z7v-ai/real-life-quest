// Liest aus einem Foto (erkanntem Text) einen wiederkehrenden Termin heraus:
// entweder eine Regel ("jeden Mittwoch", "monatlich am 10.") oder eine Liste fester Termine.
import { extractDraft, findDates, type OcrLine } from './extract';
import { dateKey, type Rule } from './series';

export interface SeriesGuess {
  title?: string;
  rule?: Omit<Rule, 'start'>;
  dates?: string[];
}

const DAY_WORDS: [RegExp, number][] = [
  [/montag/i, 1], [/dienstag/i, 2], [/mittwoch/i, 3], [/donnerstag/i, 4], [/freitag/i, 5], [/samstag|sonnabend/i, 6], [/sonntag/i, 7],
];

export function guessRule(text: string): Omit<Rule, 'start'> | undefined {
  const t = text.toLowerCase();
  if (/täglich|taeglich|jeden tag\b/.test(t)) return { freq: 'taeglich' };
  if (/werktags|arbeitstag|mo(ntag)?\.?\s*(bis|[-–])\s*fr(eitag)?/.test(t)) return { freq: 'arbeitstage' };
  const every: 1 | 2 = /14-?tägig|14-?taegig|alle (zwei|2) wochen|zweiwöchentlich|zweiwoechentlich|jeden zweiten/.test(t) ? 2 : 1;
  const days = DAY_WORDS.filter(([re]) => re.test(t)).map(([, d]) => d);
  if (days.length && (/jeden|jede|immer|wöchentlich|woechentlich|\w+tags\b|\w+s\b/.test(t) || every === 2)) {
    return { freq: 'woechentlich', weekdays: days, every };
  }
  const md = t.match(/(?:jeden|am|zum)\s+(\d{1,2})\.\s*(?:(?:eines|des|im|jeden)\s+)?monat/);
  if (md) return { freq: 'monatlich', monthDay: Math.min(31, Number(md[1])) };
  if (/monatlich|jeden monat/.test(t)) return { freq: 'monatlich', monthDay: 1 };
  if (/jährlich|jaehrlich|jedes jahr/.test(t)) return { freq: 'jaehrlich' };
  return undefined;
}

const STOP = /^(ihre?|die|der|das|den|termine?|zur|zum|für|fuer|am|im|in|um|und|von|bis|nächsten?|naechsten?|folgende[n]?|sind|ist|\d{4}|jeden|jede|immer)$/i;

/** Kurzer Titel: die Zeile direkt vor der Wiederholung bzw. dem ersten Datum, ohne Füllwörter */
function titleNear(texts: string[], idx: number): string | undefined {
  for (let i = idx - 1; i >= Math.max(0, idx - 2); i--) {
    const words = texts[i]
      .replace(/[^\p{L}\d\s-]/gu, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 1 && !STOP.test(w));
    if (words.length) {
      const t = words.slice(0, 3).join(' ');
      return t.charAt(0).toUpperCase() + t.slice(1);
    }
  }
  return undefined;
}

export function guessSeries(lines: OcrLine[], now: number): SeriesGuess {
  const texts = lines.map((l) => l.text);
  const text = texts.join('\n');
  const dates = [...new Set(findDates(text).filter((t) => t >= now - 86400000).map(dateKey))].sort();
  const hit = texts.findIndex((t) => guessRule(t) || findDates(t).length);
  const title = (hit > 0 && titleNear(texts, hit)) || extractDraft(lines, now).draft.title;
  const rule = guessRule(text);
  if (dates.length >= 2) return { title, dates, rule };
  return { title, rule };
}
