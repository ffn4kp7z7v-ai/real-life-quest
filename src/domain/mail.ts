// E-Mails fuer den Post-Tag: eingefuegter Text oder .eml-Datei -> Kunde.
// Alles laeuft auf dem Handy, nichts wird verschickt.
import { extractDraft, type OcrLine } from './extract';
import { guessCat } from './spend';
import type { Task, TaskDraft } from './types';

export interface Mail {
  subject?: string;
  from?: string;
  date?: number;
  body: string;
}

function decodeQP(s: string): string {
  const bytes: number[] = [];
  const t = s.replace(/=\r?\n/g, '');
  for (let i = 0; i < t.length; i++) {
    if (t[i] === '=' && /^[0-9A-F]{2}$/i.test(t.slice(i + 1, i + 3))) {
      bytes.push(parseInt(t.slice(i + 1, i + 3), 16));
      i += 2;
    } else bytes.push(t.charCodeAt(i) & 0xff);
  }
  return new TextDecoder('utf-8').decode(new Uint8Array(bytes));
}

function decodeB64(s: string): string {
  try {
    const bin = atob(s.replace(/\s+/g, ''));
    return new TextDecoder('utf-8').decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  } catch {
    return s;
  }
}

/** =?utf-8?Q?...?= / =?utf-8?B?...?= in Kopfzeilen */
function decodeWords(s: string): string {
  return s.replace(/=\?([^?]+)\?([QB])\?([^?]*)\?=/gi, (_, _cs, enc: string, txt: string) =>
    enc.toUpperCase() === 'B' ? decodeB64(txt) : decodeQP(txt.replace(/_/g, ' ')),
  );
}

function htmlToText(html: string): string {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
    .replace(/<br\s*\/?>|<\/(p|div|tr|li|h\d)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&euro;/g, '€')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\n{3,}/g, '\n\n');
}

function headersOf(block: string): Map<string, string> {
  const h = new Map<string, string>();
  for (const line of block.replace(/\r?\n[ \t]+/g, ' ').split(/\r?\n/)) {
    const m = line.match(/^([\w-]+):\s*(.*)$/);
    if (m) h.set(m[1].toLowerCase(), m[2]);
  }
  return h;
}

function decodePart(headers: Map<string, string>, body: string): string {
  const enc = (headers.get('content-transfer-encoding') ?? '').toLowerCase();
  let text = enc.includes('base64') ? decodeB64(body) : enc.includes('quoted') ? decodeQP(body) : body;
  if (/text\/html/i.test(headers.get('content-type') ?? '')) text = htmlToText(text);
  return text;
}

/** Den lesbaren Text aus einem (evtl. mehrteiligen) Mail-Koerper holen: text/plain bevorzugt */
function bodyOf(headers: Map<string, string>, body: string, depth = 0): string {
  const type = headers.get('content-type') ?? '';
  const boundary = type.match(/boundary="?([^";]+)"?/i)?.[1];
  if (!boundary || depth > 4) return decodePart(headers, body);
  const parts = body
    .split(`--${boundary}`)
    .slice(1)
    .filter((p) => !p.startsWith('--'))
    .map((p) => {
      const i = p.search(/\r?\n\r?\n/);
      return { h: headersOf(p.slice(0, i)), b: p.slice(i).replace(/^\r?\n\r?\n/, '') };
    });
  const plain = parts.find((p) => /text\/plain/i.test(p.h.get('content-type') ?? ''));
  const html = parts.find((p) => /text\/html/i.test(p.h.get('content-type') ?? ''));
  const multi = parts.find((p) => /multipart\//i.test(p.h.get('content-type') ?? ''));
  if (plain) return decodePart(plain.h, plain.b);
  if (multi) return bodyOf(multi.h, multi.b, depth + 1);
  if (html) return decodePart(html.h, html.b);
  return '';
}

/** .eml-Datei lesen */
export function parseEml(raw: string): Mail {
  const i = raw.search(/\r?\n\r?\n/);
  const head = headersOf(i > 0 ? raw.slice(0, i) : raw);
  const body = i > 0 ? raw.slice(i).replace(/^\r?\n\r?\n/, '') : '';
  const date = head.get('date') ? Date.parse(head.get('date')!) : NaN;
  return {
    subject: head.get('subject') && decodeWords(head.get('subject')!),
    from: head.get('from') && decodeWords(head.get('from')!).replace(/\s*<[^>]+>/, '').replace(/"/g, '').trim(),
    date: Number.isNaN(date) ? undefined : date,
    body: bodyOf(head, body).trim(),
  };
}

/** Eingefuegter Text: "Von:"/"Betreff:" werden erkannt, wenn vorhanden */
export function parsePasted(text: string): Mail {
  const from = text.match(/^(?:von|from):\s*(.+)$/im)?.[1];
  const subject = text.match(/^(?:betreff|subject):\s*(.+)$/im)?.[1];
  return { from: from?.replace(/\s*<[^>]+>/, '').replace(/"/g, '').trim(), subject: subject?.trim(), body: text.trim() };
}

/** Aus einer Mail einen Kunden machen (Titel, Art, Frist, Betrag, Kurzfassung) */
export function mailToDraft(m: Mail, now: number): TaskDraft {
  const lines = [m.subject ? `Betreff: ${m.subject}` : '', ...m.body.split(/\r?\n/)].filter((l) => l.trim());
  const box = { x0: 0, y0: 0, x1: 0, y1: 0 };
  const ocr: OcrLine[] = lines.map((text) => ({ text, bbox: box, words: [] }));
  const ex = extractDraft(ocr, now);
  const d = ex.draft;
  let title = d.title && d.title.length > 2 ? d.title : (m.subject ?? 'E-Mail').slice(0, 60);
  // neues Abo erkannt (Willkommens-/Vertragsmail): als Abo pruefen
  const all = `${m.subject ?? ''}\n${m.body}`;
  if (/\babo(nnement)?\b|mitgliedschaft|pro monat|monatlich|\/\s?monat/i.test(all) && !/mahnung|zahlungserinnerung/i.test(all)) title = 'Neues Abo prüfen';
  // allgemeine Titel mit dem Absender ergaenzen ("Rechnung bezahlen – Musterstrom")
  const who = (ex.sender ?? m.from)?.replace(/\s+(gmbh|ag|kg|se|ug|e\.?\s?v\.?)$/i, '').trim();
  if (who && who.length < 30 && !title.toLowerCase().includes(who.toLowerCase().split(' ')[0])) title = `${title} – ${who}`;
  const note = [m.from ? `✉️ Von: ${m.from}` : '', m.subject ? `Betreff: ${m.subject}` : '', d.note ?? ''].filter(Boolean).join('\n');
  return {
    title,
    kind: d.kind ?? 'sonstiges',
    effort: d.effort ?? 'klein',
    dueAt: d.dueAt,
    amount: d.amount,
    note: note || undefined,
    category: d.amount !== undefined ? guessCat(`${title} ${m.subject ?? ''}`) : undefined,
  };
}

/** Naechster Post-Tag (8 Uhr). Ist heute Post-Tag und schon 8 Uhr: jetzt. */
export function nextMailDay(now: number, mailDay: number): number {
  const d = new Date(now);
  const wd = ((d.getDay() + 6) % 7) + 1;
  const at8 = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 8).getTime();
  if (wd === mailDay) return now >= at8 ? now : at8;
  const add = (mailDay - wd + 7) % 7;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + add, 8).getTime();
}

/** Liegt im Briefkasten (wartet auf den Post-Tag) */
export const inMailbox = (t: Task) => t.source === 'email' && t.status === 'weg' && t.snoozeCount === 0;
