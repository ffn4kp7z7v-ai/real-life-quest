// Liest Abfallkalender (ICS, PDF-/Foto-Text) und Vertragsdaten (Mail, Rechnung) ein.
// Alles laeuft auf dem Geraet – nichts wird verschickt.
import { findAmount } from './extract';
import { dateKey, type Occurrence, type WasteType } from './series';

/** Muellart anhand von Stichwoertern */
const WASTE_WORDS: [RegExp, WasteType][] = [
  [/40\s?-?\s?l(iter)?\b/i, 'liter40'],
  [/rest(m[üu]ll|abfall|tonne)?\b|hausm[üu]ll|graue tonne|schwarze tonne/i, 'hausmuell'],
  [/\bbio|kompost|braune tonne|gr[üu]ne tonne/i, 'bio'],
  [/gelb|wertstoff|leichtverpack|\blvp\b|verpackung/i, 'gelb'],
  [/papier|pappe|\bppk\b|blaue tonne|altpapier/i, 'papier'],
  [/\bglas|altglas/i, 'glas'],
];

export function wasteTypesIn(text: string): WasteType[] {
  const out: WasteType[] = [];
  for (const [re, t] of WASTE_WORDS) if (re.test(text) && !out.includes(t)) out.push(t);
  // "40 Liter Restmuell" ist nur die kleine Tonne
  return out.includes('liter40') ? out.filter((t) => t !== 'hausmuell') : out;
}

/** Termine nach Tag zusammenfassen */
function group(pairs: { date: string; items: WasteType[] }[]): Occurrence[] {
  const map = new Map<string, WasteType[]>();
  for (const p of pairs) {
    const cur = map.get(p.date) ?? [];
    for (const i of p.items) if (!cur.includes(i)) cur.push(i);
    map.set(p.date, cur);
  }
  return [...map]
    .filter(([, items]) => items.length)
    .map(([date, items]) => ({ date, items }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** ICS-Datei (z. B. Export vom Abfallwirtschaftsbetrieb) */
export function parseWasteIcs(ics: string): Occurrence[] {
  // gefaltete Zeilen wieder zusammensetzen
  const text = ics.replace(/\r?\n[ \t]/g, '');
  const pairs: { date: string; items: WasteType[] }[] = [];
  for (const ev of text.split(/BEGIN:VEVENT/).slice(1)) {
    const d = ev.match(/DTSTART[^:\r\n]*:(\d{4})(\d{2})(\d{2})/);
    const s = ev.match(/SUMMARY[^:\r\n]*:(.*)/);
    if (!d) continue;
    const found = wasteTypesIn(`${s?.[1] ?? ''} ${ev.match(/DESCRIPTION[^:\r\n]*:(.*)/)?.[1] ?? ''}`);
    const items: WasteType[] = found.length ? found : ['hausmuell'];
    const first = new Date(Number(d[1]), Number(d[2]) - 1, Number(d[3]), 12);
    pairs.push({ date: dateKey(first.getTime()), items });
    // einfache Wiederholung (z. B. alle 2 Wochen) fuer ein Jahr ausrollen
    const rr = ev.match(/RRULE:([^\r\n]*)/)?.[1];
    if (rr) {
      const freq = rr.match(/FREQ=(DAILY|WEEKLY|MONTHLY)/)?.[1];
      const interval = Number(rr.match(/INTERVAL=(\d+)/)?.[1] ?? 1);
      const count = Number(rr.match(/COUNT=(\d+)/)?.[1] ?? 0);
      const u = rr.match(/UNTIL=(\d{4})(\d{2})(\d{2})/);
      const until = u ? new Date(Number(u[1]), Number(u[2]) - 1, Number(u[3]), 23).getTime() : first.getTime() + 366 * 864e5;
      for (let i = 1; freq && i < 400 && (!count || i < count); i++) {
        const n = new Date(first);
        if (freq === 'DAILY') n.setDate(n.getDate() + i * interval);
        if (freq === 'WEEKLY') n.setDate(n.getDate() + 7 * i * interval);
        if (freq === 'MONTHLY') n.setMonth(n.getMonth() + i * interval);
        if (n.getTime() > until) break;
        pairs.push({ date: dateKey(n.getTime()), items });
      }
    }
  }
  return group(pairs);
}

/**
 * Textzeilen eines Plans (PDF oder Foto). Erkennt pro Zeile Daten und Muellarten;
 * steht die Art nur in einer Ueberschrift, gilt sie fuer die folgenden Zeilen.
 */
export function parseWasteLines(lines: string[], now: number): Occurrence[] {
  const all = lines.join(' ');
  const yearHit = all.match(/\b(20\d{2})\b/);
  const baseYear = yearHit ? Number(yearHit[1]) : new Date(now).getFullYear();
  const pairs: { date: string; items: WasteType[] }[] = [];
  let header: WasteType[] = [];
  for (const line of lines) {
    const types = wasteTypesIn(line);
    const dates: string[] = [];
    for (const m of line.matchAll(/\b(\d{1,2})\.\s?(\d{1,2})\.(?:\s?(\d{4}|\d{2})\b)?/g)) {
      const d = Number(m[1]);
      const mo = Number(m[2]);
      let y = m[3] ? Number(m[3]) : baseYear;
      if (y < 100) y += 2000;
      if (mo < 1 || mo > 12 || d < 1 || d > 31) continue;
      const dt = new Date(y, mo - 1, d, 12);
      if (dt.getMonth() !== mo - 1) continue;
      dates.push(dateKey(dt.getTime()));
    }
    if (!dates.length) {
      if (types.length) header = types;
      continue;
    }
    const items = types.length ? types : header;
    if (items.length) for (const date of dates) pairs.push({ date, items });
  }
  return group(pairs);
}

export interface ContractGuess {
  provider?: string;
  amount?: number;
  customerNo?: string;
  email?: string;
  freq?: 'monatlich' | 'jaehrlich';
  day?: number;
}

const PROVIDERS = /(?<![\p{L}])(netflix|spotify|disney\+?|amazon prime|dazn|sky|apple|youtube premium|telekom|vodafone|o2|1&1|congstar|freenet|unitymedia|vattenfall|e\.on|eon|eprimo|stadtwerke|mcfit|fitx|urban sports|clever fit|allianz|huk|ergo|axa|devk|r\+v|signal iduna|adac|zeit|spiegel|faz|süddeutsche|bild\+?|audible|kindle unlimited|xbox|playstation|nintendo|github|dropbox|icloud|google one|microsoft 365|chatgpt|gez|rundfunk)(?![\p{L}])/iu;

/** Vertragsdaten aus einer Bestaetigungs-Mail, Rechnung oder einem Vertrag */
export function guessContract(text: string): ContractGuess {
  const g: ContractGuess = {};
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  // E-Mail: bevorzugt Kuendigungs-/Kundenservice-Adresse, keine noreply
  const mails = [...text.matchAll(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g)].map((m) => m[0].replace(/\.$/, ''));
  const useful = mails.filter((m) => !/no-?reply|donotreply|newsletter/i.test(m));
  const prefer = [/k[üu]ndig|kuendig|cancel/i, /kundenservice|service|support|kontakt|info/i];
  g.email = prefer.map((re) => useful.find((m) => re.test(m))).find(Boolean) ?? useful[0];

  // Kundennummer / Vertragsnummer
  const no = text.match(/(?:kunden|vertrags|mitglieds|konto|versicherungs)[-\s]?(?:nr|nummer|n°)\.?\s*[:#]?\s*([A-Z0-9][A-Z0-9-/]{3,})/i);
  if (no) g.customerNo = no[1];

  // Anbieter: bekannter Name, sonst "Von:"-Zeile, sonst Domain der Mail
  const known = text.match(PROVIDERS);
  const from = text.match(/^(?:von|from):\s*"?([^"<\n]+?)"?\s*(?:<|$)/im);
  if (from && !from[1].includes('@')) g.provider = from[1].trim();
  else if (known) g.provider = known[1].replace(/^\w/, (c) => c.toUpperCase());
  else {
    const dom = (mails[0] ?? '').split('@')[1]?.split('.').slice(-2, -1)[0];
    if (dom) g.provider = dom.replace(/^\w/, (c) => c.toUpperCase());
  }

  g.amount = findAmount(lines);
  if (g.amount === undefined) {
    const a = text.match(/(\d{1,4}(?:[.,]\d{2}))\s*(?:€|eur)/i);
    if (a) g.amount = Number(a[1].replace(',', '.'));
  }

  if (/j[äa]hrlich|pro jahr|im jahr|\/\s?jahr|jahresbeitrag|jahresabo/i.test(text)) g.freq = 'jaehrlich';
  else if (/monatlich|mtl\.|pro monat|im monat|\/\s?monat|monatsbeitrag/i.test(text)) g.freq = 'monatlich';

  const day = text.match(/(?:zum|am|jeweils am)\s+(\d{1,2})\.\s*(?:(?:eines|des|jeden)\s+)?monat/i);
  if (day) g.day = Math.min(31, Number(day[1]));
  return g;
}

/** Kuendigungsschreiben (wird lokal erzeugt) */
export function cancelLetter(c: { provider: string; customerNo?: string; name?: string; what: string }): { subject: string; body: string } {
  const subject = `Kündigung ${c.what}${c.customerNo ? ` – Kundennr. ${c.customerNo}` : ''}`;
  const body = [
    'Sehr geehrte Damen und Herren,',
    '',
    `hiermit kündige ich meinen Vertrag „${c.what}“${c.customerNo ? ` (Kunden-/Vertragsnummer: ${c.customerNo})` : ''} fristgerecht zum nächstmöglichen Zeitpunkt.`,
    '',
    'Bitte bestätigen Sie mir die Kündigung und das Vertragsende schriftlich per E-Mail. Einer Verlängerung oder Rückwerbung widerspreche ich.',
    '',
    'Mit freundlichen Grüßen',
    c.name?.trim() || '[Dein Name]',
  ].join('\n');
  return { subject, body };
}
