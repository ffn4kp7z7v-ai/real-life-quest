// Liest aus erkanntem Brief-Text eine Aufgabe heraus (Frist, Betrag, Art, Titel)
// und schlaegt sensible Stellen zum Schwaerzen vor.
// Reine Funktionen ohne Abhaengigkeit zur Texterkennung selbst.
import { DAY } from './logic';
import type { Effort, TaskDraft, TaskKind } from './types';
import { summarize } from './summary';

export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface OcrWord {
  text: string;
  bbox: Box;
}

export interface OcrLine {
  text: string;
  bbox: Box;
  words: OcrWord[];
}

export interface Extraction {
  draft: Partial<TaskDraft>;
  sender?: string;
  /** Kurze Beschreibung fuer die Oberflaeche, z. B. "Frist 20.12." */
  found: string[];
}

// ---------- Schwaerzen ----------

function inside(word: OcrWord, r: Box): boolean {
  const cx = (word.bbox.x0 + word.bbox.x1) / 2;
  const cy = (word.bbox.y0 + word.bbox.y1) / 2;
  return cx >= r.x0 && cx <= r.x1 && cy >= r.y0 && cy <= r.y1;
}

/** Entfernt alle Woerter, die unter einem schwarzen Balken liegen. */
export function withoutRedacted(lines: OcrLine[], redactions: Box[]): OcrLine[] {
  return lines
    .map((l) => {
      const words = l.words.filter((w) => !redactions.some((r) => inside(w, r)));
      return { ...l, words, text: words.map((w) => w.text).join(' ') };
    })
    .filter((l) => l.words.length > 0);
}

function union(words: OcrWord[], pad: number): Box {
  return {
    x0: Math.min(...words.map((w) => w.bbox.x0)) - pad,
    y0: Math.min(...words.map((w) => w.bbox.y0)) - pad,
    x1: Math.max(...words.map((w) => w.bbox.x1)) + pad,
    y1: Math.max(...words.map((w) => w.bbox.y1)) + pad,
  };
}

const ID_LABEL =
  /^(kunden-?n(r|ummer)|kd\.?-?nr|vertrags-?n(r|ummer)|versicherungs-?n(r|ummer)|mitglieds-?n(r|ummer)|personal-?n(r|ummer)|steuer-?(id|nummer|nr)|identifikationsnummer|aktenzeichen|zählernummer|zaehlernummer|konto-?n(r|ummer)|bic|swift|iban)\.?:?$/i;

/** Vorschlaege fuer Stellen, die geschwaerzt werden sollten: IBAN, BIC, Kunden-/Vertragsnummern. */
export function suggestRedactions(lines: OcrLine[]): Box[] {
  const out: Box[] = [];
  for (const line of lines) {
    const ws = line.words;
    for (let i = 0; i < ws.length; i++) {
      const t = ws[i].text.replace(/[^A-Za-z0-9]/g, '');
      // IBAN: beginnt mit Laendercode + 2 Pruefziffern, oft in 4er-Gruppen getrennt
      if (/^[A-Z]{2}\d{2}[A-Z0-9]*$/.test(t)) {
        const group = [ws[i]];
        let len = t.length;
        for (let j = i + 1; j < ws.length && len < 34; j++) {
          const g = ws[j].text.replace(/[^A-Za-z0-9]/g, '');
          if (!/^[A-Z0-9]{1,4}$/.test(g)) break;
          group.push(ws[j]);
          len += g.length;
        }
        if (len >= 15) {
          out.push(union(group, 6));
          i += group.length - 1;
          continue;
        }
      }
      // Wert hinter einer Beschriftung wie "Kundennummer:" oder "BIC"
      if (ID_LABEL.test(ws[i].text) || (i + 1 < ws.length && ID_LABEL.test(`${ws[i].text}${ws[i + 1].text}`))) {
        const start = ID_LABEL.test(ws[i].text) ? i + 1 : i + 2;
        const group: OcrWord[] = [];
        for (let j = start; j < ws.length && group.length < 8; j++) {
          if (!/[0-9A-Z]/.test(ws[j].text) || /^[a-zäöü]/.test(ws[j].text)) break;
          group.push(ws[j]);
        }
        if (group.length) out.push(union(group, 6));
      }
    }
  }
  return out;
}

// ---------- Datum ----------

const MONTHS: Record<string, number> = {
  januar: 1, jan: 1, februar: 2, feb: 2, märz: 3, maerz: 3, mär: 3, april: 4, apr: 4, mai: 5,
  juni: 6, jun: 6, juli: 7, jul: 7, august: 8, aug: 8, september: 9, sep: 9, sept: 9,
  oktober: 10, okt: 10, november: 11, nov: 11, dezember: 12, dez: 12,
};

function endOfDayTs(y: number, m: number, d: number): number | undefined {
  if (y < 100) y += 2000;
  if (m < 1 || m > 12 || d < 1 || d > 31) return undefined;
  const dt = new Date(y, m - 1, d, 23, 59, 59, 999);
  if (dt.getMonth() !== m - 1) return undefined;
  return dt.getTime();
}

export function findDates(text: string): number[] {
  const out: { idx: number; ts: number }[] = [];
  for (const m of text.matchAll(/\b(\d{1,2})\s?\.\s?(\d{1,2})\s?\.\s?(\d{4}|\d{2})\b/g)) {
    const ts = endOfDayTs(+m[3], +m[2], +m[1]);
    if (ts) out.push({ idx: m.index ?? 0, ts });
  }
  for (const m of text.matchAll(/\b(\d{1,2})\.?\s+([A-Za-zäÄ]{3,9})\.?\s+(\d{4})\b/g)) {
    const mon = MONTHS[m[2].toLowerCase()];
    const ts = mon ? endOfDayTs(+m[3], mon, +m[1]) : undefined;
    if (ts) out.push({ idx: m.index ?? 0, ts });
  }
  return out.sort((a, b) => a.idx - b.idx).map((d) => d.ts);
}

const DUE_WORDS =
  /(fällig|faellig|zahlbar|zahlungsziel|bis zum|bis spätestens|bis spaetestens|spätestens|spaetestens|frist|einzureichen|abbuchung|abgebucht|eingang bis|gültig bis|bis)/i;

function findDue(lines: string[], now: number): number | undefined {
  const plausible = (ts: number) => ts > now - 60 * DAY && ts < now + 400 * DAY;
  // 1. Datum in einer Zeile mit Frist-Wort (oder direkt darunter)
  for (const strong of [true, false]) {
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(DUE_WORDS);
      if (!m || (strong && m[1].toLowerCase() === 'bis')) continue;
      const after = lines[i].slice(m.index ?? 0);
      const d = findDates(after).find(plausible) ?? (i + 1 < lines.length ? findDates(lines[i + 1]).find(plausible) : undefined);
      if (d) return d;
    }
  }
  // 2. "innerhalb von 14 Tagen" -> Briefdatum + 14 Tage
  const all = lines.join('\n');
  const rel = all.match(/innerhalb\s+(?:von\s+)?(\d{1,2}|einer|zwei|vier)\s+(tagen|wochen?)/i);
  if (rel) {
    const words: Record<string, number> = { einer: 1, zwei: 2, vier: 4 };
    const n = words[rel[1].toLowerCase()] ?? +rel[1];
    const days = /woche/i.test(rel[2]) ? n * 7 : n;
    const letterDate = findDates(all).filter((ts) => ts <= now + DAY).sort((a, b) => b - a)[0] ?? now;
    const d = new Date(letterDate + days * DAY);
    d.setHours(23, 59, 59, 999);
    return d.getTime();
  }
  return undefined;
}

// ---------- Betrag ----------

const AMOUNT_RE = /(?:€|EUR|Euro)?\s*(-?\d{1,3}(?:[.\s]\d{3})*,\d{2})\s*(€|EUR|Euro)?/gi;
/** Reihenfolge = Wichtigkeit */
const AMOUNT_KEYS = [
  'gesamtbetrag', 'rechnungsbetrag', 'zahlbetrag', 'zu zahlen', 'endbetrag', 'gesamtsumme',
  'offener betrag', 'offene forderung', 'mahnbetrag', 'abschlag', 'beitrag', 'summe', 'betrag', 'gesamt',
];
const AMOUNT_WORDS = new RegExp(`(${AMOUNT_KEYS.join('|')})`, 'i');

function parseAmount(s: string): number {
  return Number(s.replace(/[.\s]/g, '').replace(',', '.'));
}

export function findAmount(lines: string[]): number | undefined {
  const withCurrency: number[] = [];
  let best: { amount: number; prio: number } | undefined;
  for (let i = 0; i < lines.length; i++) {
    const amounts = [...lines[i].matchAll(AMOUNT_RE)];
    const kw = lines[i].match(AMOUNT_WORDS);
    for (const m of amounts) {
      const value = parseAmount(m[1]);
      if (!(value > 0) || value > 100000) continue;
      if (/€|EUR|Euro/i.test(m[0])) withCurrency.push(value);
      if (kw) {
        const prio = AMOUNT_KEYS.indexOf(kw[1].toLowerCase());
        // spaetere Zeilen (Gesamtsumme steht meist unten) gewinnen bei gleicher Prioritaet
        if (!best || prio <= best.prio) best = { amount: value, prio };
      }
    }
  }
  if (best) return best.amount;
  return withCurrency.length ? Math.max(...withCurrency) : undefined;
}

// ---------- Kurzer Titel (1-3 Woerter, als Aufgabe) ----------

/** Thema des Schreibens. Reihenfolge: speziell vor allgemein. */
const TOPICS: [RegExp, string][] = [
  [/kfz-?steuer|kraftfahrzeugsteuer/i, 'Kfz-Steuer'],
  [/grundsteuer/i, 'Grundsteuer'],
  [/einkommen-?steuer|steuerbescheid|steuererklärung|steuererklaerung/i, 'Steuer'],
  [/rundfunk|beitragsservice/i, 'Rundfunkbeitrag'],
  [/nebenkosten|betriebskosten/i, 'Nebenkosten'],
  [/\bmiete\b|mietvertrag|mieterhöhung/i, 'Miete'],
  [/\bstrom/i, 'Strom'],
  [/erdgas|\bgas(versorgung|rechnung|abschlag)?\b/i, 'Gas'],
  [/abwasser|trinkwasser|wasserversorgung|\bwasser\b/i, 'Wasser'],
  [/abfallgebühr|müllgebühr|abfallgebuehr|muellgebuehr/i, 'Müllgebühren'],
  [/mobilfunk|handyvertrag|vodafone|telekom|\bo2\b/i, 'Handy'],
  [/internet|\bdsl\b|glasfaser/i, 'Internet'],
  [/bauspar/i, 'Bausparvertrag'],
  [/familienversicherung/i, 'Familienversicherung'],
  [/kfz-?versicherung|autoversicherung/i, 'Autoversicherung'],
  [/haftpflicht/i, 'Haftpflicht'],
  [/hausrat/i, 'Hausrat'],
  [/rentenversicherung|\brente\b/i, 'Rente'],
  [/krankenkasse|krankenversicherung|\baok\b|\btk\b|barmer|\bdak\b/i, 'Krankenkasse'],
  [/versicherung/i, 'Versicherung'],
  [/kita|kindergarten/i, 'Kita'],
  [/zahnarzt/i, 'Zahnarzt'],
  [/darlehen|kredit/i, 'Kredit'],
  [/jobcenter|arbeitsagentur|agentur für arbeit/i, 'Jobcenter'],
  [/mahnbescheid|gericht/i, 'Gericht'],
];

/** Gegenstand, mit dem etwas getan werden soll */
const OBJECTS: [RegExp, string][] = [
  [/fragebogen/i, 'Fragebogen'],
  [/formular/i, 'Formular'],
  [/unterlagen/i, 'Unterlagen'],
  [/nachweis/i, 'Nachweis'],
  [/vollmacht/i, 'Vollmacht'],
  [/antrag/i, 'Antrag'],
];

/** Was zu tun ist (Reihenfolge = Vorrang) */
const ACTIONS: [RegExp, string][] = [
  [/zu zahlen|zahlbar|überweisen sie|ueberweisen sie|bitte (be)?zahlen/i, 'bezahlen'],
  [/zurück(zu)?(senden|schicken)|senden sie[\s\S]{0,120}?zurück|schicken sie[\s\S]{0,120}?zurück|zurücksendung/i, 'zurücksenden'],
  [/einreichen|nachreichen|vorlegen|einzureichen/i, 'einreichen'],
  [/unterschreiben|unterschrift|unterzeichnen/i, 'unterschreiben'],
  [/ausfüllen|auszufüllen|ausfuellen/i, 'ausfüllen'],
  [/widerspruch|einspruch/i, 'prüfen'],
  [/termin\b|terminvereinbarung/i, 'Termin machen'],
];

function firstMatch(list: [RegExp, string][], text: string): string | undefined {
  return list.find(([re]) => re.test(text))?.[1];
}

/** Laengstes Hauptwort einer Zeile (deutsche Komposita sind meist das Thema) */
function keyNoun(line: string): string | undefined {
  const nouns = line
    .split(/[\s:,;/()–-]+/)
    .filter((w) => /^[A-ZÄÖÜ][a-zäöüß]{5,}$/.test(w) && !/^(Ihre?[mnrs]?|Sehr|Geehrte[rn]?|Damen|Herren|Bitte|Datum|Seite)$/.test(w));
  return nouns.sort((a, b) => b.length - a.length)[0];
}

const PRICE_CHANGE = /preis(anpassung|änderung|aenderung|erhöhung|erhoehung|senkung)|neuen? (arbeits|grund|verbrauchs)preis|preise? (steig|erhöh|änder|sink|anpass)|tarifanpassung/i;

const UTILITIES = new Set(['Strom', 'Gas', 'Wasser', 'Handy', 'Internet']);

export function shortTitle(kind: TaskKind, text: string, subject?: string, sender?: string): string {
  const isMahnung = /mahnung|zahlungserinnerung/i.test(text);
  if (kind === 'rechnung') {
    const topic = (subject && firstMatch(TOPICS, subject)) ?? firstMatch(TOPICS, text);
    if (isMahnung) return topic ? `Mahnung ${topic} bezahlen` : 'Mahnung bezahlen';
    if (topic && UTILITIES.has(topic)) return `${topic}rechnung bezahlen`;
    if (topic) return `${topic} bezahlen`;
    const who = sender?.split(/\s+/)[0];
    return who ? `Rechnung ${who} bezahlen` : 'Rechnung bezahlen';
  }
  const action = firstMatch(ACTIONS, text);
  const object = firstMatch(OBJECTS, text);
  const topic = (subject && firstMatch(TOPICS, subject)) ?? firstMatch(TOPICS, text) ?? (subject ? keyNoun(subject) : undefined);
  if (action && action !== 'prüfen' && action !== 'bezahlen' && object) return `${object} ${action}`;
  if (action === 'Termin machen') return topic ? `${topic}: Termin machen` : 'Termin machen';
  if (PRICE_CHANGE.test(text) && topic) return UTILITIES.has(topic) ? `${topic}preis prüfen` : `${topic}: neuer Preis`;
  if (/widerspruch|einspruch/i.test(text) && /bescheid/i.test(text)) return topic ? `${topic}-Bescheid prüfen` : 'Bescheid prüfen';
  if (topic && action) return `${topic} ${action}`;
  if (topic) return `${topic} prüfen`;
  if (object) return `${object} prüfen`;
  const who = sender?.split(/\s+/)[0];
  return who ? `Brief ${who} prüfen` : `${KIND_TITLE[kind]} prüfen`;
}

// ---------- Art & Titel ----------

function findKind(text: string): TaskKind {
  // Preisaenderung ist eine Mitteilung, keine Rechnung (auch wenn "Abschlag" drinsteht)
  if (PRICE_CHANGE.test(text) && !/rechnungsbetrag|zahlbar|zu zahlen/i.test(text)) {
    return /widerspruch|kündig/i.test(text) ? 'frist' : 'brief';
  }
  if (/(rechnung|mahnung|zahlungserinnerung|zahlungsaufforderung|lastschrift|beitragsrechnung|abschlag)/i.test(text)) return 'rechnung';
  if (/(bescheid|widerspruch|einspruch|anhörung|anhoerung|frist|vorladung|antrag|nachweis|einreichen)/i.test(text)) return 'frist';
  return 'brief';
}

const ORG = /(gmbh|\bag\b|e\.\s?v\.|\bkg\b|stadtwerke|versicherung|krankenkasse|\baok\b|\btk\b|barmer|finanzamt|bank|sparkasse|amt\b|stadt\b|gemeinde|landratsamt|jobcenter|agentur|telekom|vodafone|o2|1&1|rundfunk|beitragsservice|verwaltung|kanzlei|praxis)/i;
const SUBJECT_WORDS =
  /(rechnung|mahnung|zahlungserinnerung|bescheid|kündigung|kuendigung|vertrag|erinnerung|mitteilung|beitrag|abrechnung|anhörung|bestätigung|einladung|antrag|steuer)/i;

function clean(s: string): string {
  return s.replace(/\s+/g, ' ').replace(/^[^A-Za-zÄÖÜäöü0-9]+|[^A-Za-zÄÖÜäöü0-9).!]+$/g, '').trim();
}

function findSender(lines: OcrLine[]): string | undefined {
  if (!lines.length) return undefined;
  const top = Math.min(...lines.map((l) => l.bbox.y0));
  const bottom = Math.max(...lines.map((l) => l.bbox.y1));
  const upper = lines.filter((l) => l.bbox.y0 < top + (bottom - top) * 0.35);
  for (const l of upper) {
    const name = l.text
      .split(/[·|,•+]|\s{2,}/)[0]
      .replace(/\s+[-–]\s*\d.*$/, '')
      // Adresse abschneiden (Strasse mit Hausnummer, Postleitzahl)
      .replace(/\s+\S*(str\.|straße|strasse|weg|platz|allee|ring|gasse)\s*\d.*$/i, '')
      .replace(/\s+\d{5}\b.*$/, '');
    if (ORG.test(name) && name.length <= 50) return clean(name);
  }
  return undefined;
}

/** Zeilen wie "Kundennummer  Diktatzeichen  Datum" sind Beschriftungen, kein Betreff */
const LABEL_LINE = /(nummer|zeichen|datum|seite\s*\d|telefon|telefax|fax|e-?mail|www\.|iban|bic|durchwahl|ansprechpartner|bankverbindung|steuer-?nr|ust-?id|amtsgericht|sitz der)/i;
const SALUTATION = /^\s*(sehr geehrte|liebe[rs]?\b|hallo\b|guten tag|moin\b)/i;

function subjectOk(l: string): boolean {
  const digits = (l.match(/\d/g) ?? []).length;
  return l.length >= 6 && l.length <= 90 && digits < 8 && !LABEL_LINE.test(l) && !SALUTATION.test(l) && /[a-zäöü]{3}/i.test(l);
}

function findSubject(lines: string[]): string | undefined {
  // 1. ausdruecklich "Betreff:"
  for (const l of lines) {
    const m = l.match(/^\s*(?:betreff|betr\.?)\s*:?\s*(.{4,80})$/i);
    if (m) return clean(m[1]);
  }
  // 2. Im Geschaeftsbrief steht der Betreff direkt ueber der Anrede ("Sehr geehrte ...")
  const sal = lines.findIndex((l) => SALUTATION.test(l));
  if (sal > 0) {
    for (let i = sal - 1; i >= Math.max(0, sal - 3); i--) {
      if (findDates(lines[i]).length && lines[i].length < 30) continue;
      if (subjectOk(lines[i])) return clean(lines[i]);
    }
  }
  // 3. Zeile mit typischem Betreff-Wort
  for (const l of lines) {
    if (SUBJECT_WORDS.test(l) && subjectOk(l) && l.length <= 60 && !/^(bitte|wir|sie|ihr|ihre|für|fuer)\b/i.test(l.trim())) {
      return clean(l);
    }
  }
  return undefined;
}

const KIND_TITLE: Record<TaskKind, string> = {
  rechnung: 'Rechnung',
  brief: 'Brief',
  frist: 'Frist',
  sonstiges: 'Aufgabe',
  termin: 'Termin',
};

const KIND_EFFORT: Record<TaskKind, Effort> = {
  rechnung: 'klein',
  brief: 'mittel',
  frist: 'mittel',
  sonstiges: 'mittel',
  termin: 'klein',
};

function fmtDate(ts: number): string {
  return new Date(ts).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/** Hauptfunktion: aus den (schon geschwaerzten) Zeilen einen Aufgaben-Entwurf bauen. */
export function extractDraft(ocrLines: OcrLine[], now: number): Extraction {
  const lines = ocrLines.map((l) => l.text.trim()).filter(Boolean);
  const all = lines.join('\n');
  if (all.replace(/\s/g, '').length < 15) return { draft: {}, found: [] };

  const kind = findKind(all);
  const dueAt = findDue(lines, now);
  const amount = kind === 'rechnung' || (/€|EUR/.test(all) && !PRICE_CHANGE.test(all)) ? findAmount(lines) : undefined;
  const sender = findSender(ocrLines);
  const subject = findSubject(lines);

  const title = shortTitle(kind, all, subject, sender);
  const topic = (subject && firstMatch(TOPICS, subject)) ?? firstMatch(TOPICS, all);
  const summary = summarize(lines, { topic, dueAt, amount, todo: title, sender, now });
  const note = summary.text || undefined;

  const draft: Partial<TaskDraft> = { title, kind, effort: KIND_EFFORT[kind], dueAt, amount, note };
  return { draft, sender, found: describe(draft, sender) };
}

function describe(d: Partial<TaskDraft>, sender?: string): string[] {
  const found: string[] = [];
  if (d.kind) found.push(KIND_TITLE[d.kind]);
  if (sender) found.push(`Absender: ${sender}`);
  if (d.dueAt) found.push(`Frist ${fmtDate(d.dueAt)}`);
  if (d.amount !== undefined) found.push(`Betrag ${d.amount.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}`);
  return found;
}

/**
 * Fasst die Auswertungen mehrerer Fotos (Seiten) zusammen.
 * Fuer jedes Feld gewinnt die erste Seite, die etwas dazu gefunden hat.
 */
export function mergeExtractions(list: (Extraction | undefined)[]): Extraction | undefined {
  const real = list.filter((e): e is Extraction => !!e && !!e.draft.title);
  if (!real.length) return undefined;
  const pick = <K extends keyof TaskDraft>(k: K) => real.find((e) => e.draft[k] !== undefined)?.draft[k];
  const draft: Partial<TaskDraft> = {
    title: pick('title'),
    kind: pick('kind'),
    effort: pick('effort'),
    dueAt: pick('dueAt'),
    amount: pick('amount'),
    note: pick('note'),
  };
  const sender = real.find((e) => e.sender)?.sender;
  return { draft, sender, found: describe(draft, sender) };
}
