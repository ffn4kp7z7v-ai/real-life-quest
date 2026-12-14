// Kurze Zusammenfassung eines Briefs aus dem erkannten Text – damit man ihn nicht lesen muss.
// Regelbasiert und komplett auf dem Handy (keine KI). Ergebnis: wenige kurze Zeilen.
import { findDates } from './extract';

function fmt(ts: number): string {
  return new Date(ts).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/** Bei diesen Themen ist das Datum ein Stichtag ("ab 01.01.2027") */
const FROM_DATE = new Set(['Preisänderung', 'Beitragsänderung', 'Neuer Abschlag', 'Neue Vertragsbedingungen', 'Vertrag verlängert sich']);

/** Worum es geht – speziell vor allgemein */
const GIST: [RegExp, string][] = [
  [/preis(anpassung|änderung|aenderung|erhöhung|erhoehung|senkung)|neuen? (arbeits|grund|verbrauchs)preis|preise? (steig|erhöh|änder|sink|anpass)|preise anpassen|tarifanpassung/i, 'Preisänderung'],
  [/beitrags(anpassung|erhöhung|änderung)|beitrag (steigt|erhöht|ändert)|neuer beitrag/i, 'Beitragsänderung'],
  [/abschlag(sänderung|saenderung|s?anpassung)|neue[nr]? abschlag|abschlag.{0,40}(angepasst|geändert)/i, 'Neuer Abschlag'],
  [/jahres(ab)?rechnung|verbrauchsabrechnung|schlussrechnung|nebenkostenabrechnung|betriebskostenabrechnung/i, 'Jahresabrechnung'],
  [/mahnung|zahlungserinnerung|zahlungsaufforderung/i, 'Zahlungserinnerung'],
  [/kündigungsbestätigung|bestätigen (ihnen )?(die|ihre) kündigung/i, 'Kündigung bestätigt'],
  [/vertragsverlängerung|verlängert sich (der vertrag|automatisch)/i, 'Vertrag verlängert sich'],
  [/(geschäfts|vertrags)bedingungen|\bagb\b|änderung der bedingungen|neuen? bedingungen/i, 'Neue Vertragsbedingungen'],
  [/bescheid/i, 'Bescheid'],
  [/fragebogen/i, 'Fragebogen'],
  [/einladung|termin(vereinbarung|bestätigung)?\b/i, 'Termin'],
  [/vertragsbestätigung|auftragsbestätigung|willkommen/i, 'Vertragsbestätigung'],
  [/rechnung/i, 'Rechnung'],
  [/kündigung/i, 'Kündigung'],
];

/** Wichtige Hinweise: was man darf / muss / nicht muss */
const HINTS: [RegExp, string][] = [
  [/sonderkündigungsrecht|außerordentlich(es)? kündig|ausserordentlich(es)? kündig|(können|dürfen) sie .{0,60}kündigen|sie (können|dürfen) .{0,60}kündigen/i, 'Du kannst kündigen'],
  [/widerspruch|einspruch/i, 'Widerspruch möglich'],
  [/(müssen|brauchen) sie nichts|nichts (weiter )?(zu )?(tun|unternehmen)|keine (weiteren )?(schritte|handlung)|ändert sich (für sie )?nichts/i, 'Du musst nichts tun'],
  [/lastschrift|abgebucht|bucht.{0,30}ab|einzug(sermächtigung)?|sepa-?mandat/i, 'Wird automatisch abgebucht'],
  [/gutschrift|erstatt|guthaben|zurücküberwiesen/i, 'Du bekommst Geld zurück'],
  [/nachzahlung|nachzuzahlen/i, 'Es gibt eine Nachzahlung'],
];

const SKIP = /^(sehr geehrte|mit freundlichen|freundliche grüße|viele grüße|ihr[e]? .{0,30}team$|seite \d|telefon|fax|e-?mail|www\.|iban|bic|bankverbindung|amtsgericht|geschäftsführ|sitz der)/i;
const KEY = /(ab dem|ab \d|zum \d|seit dem|erhöh|sinkt|steigt|ändert|änderung|ct\/kwh|cent|euro|€|monatlich|pro monat|bitte|müssen sie|sollten sie|können sie|kündig|widerspruch|frist|spätestens|bis zum|neue[nr]?|beträgt)/gi;

/** Satzweise Text: Zeilen zusammenfuegen, Silbentrennung aufloesen */
function sentences(lines: string[]): string[] {
  // Nur der Brieftext nach der Anrede (Kopf mit Adressen/Nummern weglassen)
  const sal = lines.findIndex((l) => /^\s*(sehr geehrte|liebe[rs]?\b|hallo\b|guten tag)/i.test(l));
  const body = (sal >= 0 ? lines.slice(sal + 1) : lines)
    .filter((l) => !SKIP.test(l.trim()))
    .join('\n')
    .replace(/(\p{Ll})-\n(\p{Ll})/gu, '$1$2')
    .replace(/\s*\n\s*/g, ' ')
    .replace(/\s+/g, ' ');
  return body
    .split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ])/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 25 && s.length <= 260 && /[a-zäöü]{4}/.test(s) && !SKIP.test(s));
}

function shorten(s: string, max = 140): string {
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(' ')) + ' …';
}

const DATE = String.raw`(\d{1,2}\.\s?\d{1,2}\.\s?\d{2,4})`;

/**
 * Datum zu einem Stichwort: zuerst eines direkt nach "ab/zum" bzw. "bis",
 * sonst irgendein Datum im selben Satz.
 */
function dateNear(text: string, re: RegExp, now: number, lead: 'ab' | 'bis'): number | undefined {
  const leadRe = new RegExp(
    (lead === 'ab' ? String.raw`(?:\bab|\bzum|mit wirkung (?:vom|zum)|gültig (?:ab|vom))(?: dem)?\s+` : String.raw`\bbis (?:zum |spätestens )?`) + DATE,
    'gi',
  );
  const ok = (t: number) => t > now - 30 * 86400000;
  const parts = text.split(/(?<=[.!?])\s+/).filter((s) => re.test(s));
  for (const s of parts) {
    for (const m of s.matchAll(leadRe)) {
      const d = findDates(m[1]).filter(ok);
      if (d.length) return d[0];
    }
  }
  for (const m of text.matchAll(leadRe)) {
    const d = findDates(m[1]).filter(ok);
    if (d.length && lead === 'ab') return d[0];
  }
  for (const s of parts) {
    const d = findDates(s).filter(ok);
    if (d.length) return d[d.length - 1];
  }
  return undefined;
}

export interface Summary {
  /** z. B. "Preisänderung Strom ab 01.01.2027" */
  gist?: string;
  /** mehrzeiliger Text fuer die Notiz */
  text: string;
}

export function summarize(
  lines: string[],
  opts: { topic?: string; dueAt?: number; amount?: number; todo?: string; sender?: string; now: number },
): Summary {
  const all = lines.join(' ').replace(/\s+/g, ' ');
  const out: string[] = [];

  // 1. Worum geht's
  const g = GIST.find(([re]) => re.test(all));
  let gist: string | undefined;
  if (g) {
    gist = g[1];
    if (opts.topic && !gist.includes(opts.topic)) gist += ` ${opts.topic}`;
    const when = FROM_DATE.has(g[1]) ? dateNear(all, g[0], opts.now, 'ab') : undefined;
    if (when) gist += ` ab ${fmt(when)}`;
  } else if (opts.topic) {
    gist = `Schreiben zu ${opts.topic}`;
  }
  if (gist) out.push(`📌 ${gist}`);

  // 2. Hinweise (was man darf / muss)
  for (const [re, label] of HINTS) {
    if (!re.test(all)) continue;
    const until = label === 'Du kannst kündigen' || label === 'Widerspruch möglich' ? dateNear(all, re, opts.now, 'bis') : undefined;
    out.push(`👉 ${label}${until ? ` (bis ${fmt(until)})` : ''}`);
    if (out.length >= 4) break;
  }

  // 3. Was tun / bis wann
  const todo: string[] = [];
  if (opts.todo) todo.push(opts.todo);
  if (opts.amount !== undefined) todo.push(opts.amount.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' }));
  if (opts.dueAt) todo.push(`bis ${fmt(opts.dueAt)}`);
  if (todo.length) out.push(`✅ ${todo.join(' · ')}`);

  // 4. Die 1–2 aussagekraeftigsten Saetze aus dem Brief
  const scored = sentences(lines)
    .map((s, i) => ({ s, i, score: (s.match(KEY) ?? []).length + (findDates(s).length ? 1 : 0) }))
    .filter((x) => x.score >= 2)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, 2)
    .sort((a, b) => a.i - b.i);
  for (const x of scored) out.push(`„${shorten(x.s)}“`);

  if (opts.sender) out.push(`✉️ ${opts.sender}`);
  return { gist, text: out.join('\n') };
}
