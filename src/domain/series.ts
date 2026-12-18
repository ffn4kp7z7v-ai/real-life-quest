// Stammkunden: wiederkehrende Termine (z. B. Muellabfuhr).
// Jeder Termin wird am Vorabend zu einem Kunden in der Schlange.
import { DAY, HOUR } from './logic';

export type WasteType = 'hausmuell' | 'liter40' | 'glas' | 'papier' | 'gelb' | 'bio';

export const WASTE: Record<WasteType, { label: string; emoji: string }> = {
  hausmuell: { label: 'Restmüll', emoji: '⚫' },
  liter40: { label: '40-Liter-Tonne', emoji: '⚫' },
  glas: { label: 'Glas', emoji: '🍾' },
  papier: { label: 'Papier', emoji: '📦' },
  gelb: { label: 'Gelber Sack', emoji: '🟡' },
  bio: { label: 'Biotonne', emoji: '🟢' },
};

export interface Occurrence {
  /** YYYY-MM-DD, Tag des Termins */
  date: string;
  /** nur beim Abfallkalender: welche Tonnen */
  items: WasteType[];
  /** Feiertagsverschiebung */
  shifted?: boolean;
}

/** Wie oft ein eigener Stammkunde kommt */
export type Freq = 'taeglich' | 'arbeitstage' | 'woechentlich' | 'monatlich' | 'jaehrlich';

export interface Rule {
  freq: Freq;
  /** woechentlich: Wochentage 1=Mo … 7=So */
  weekdays?: number[];
  /** woechentlich: jede (1) oder jede zweite (2) Woche */
  every?: 1 | 2;
  /** monatlich: Tag im Monat (1–31); 31 = immer der letzte Tag */
  monthDay?: number;
  /** jaehrlich: Monat (1–12) und Tag */
  month?: number;
  day?: number;
  /** ab diesem Tag (YYYY-MM-DD) */
  start: string;
}

export interface Series {
  id: string;
  name: string;
  /** feste Termine (Abfallkalender, Foto); leer bei Regel */
  occurrences: Occurrence[];
  /** eigene Wiederholung statt fester Termine */
  rule?: Rule;
  /** Aufgabe, die der Kunde bringt (z. B. "Pflanzen gießen") */
  title?: string;
  /** wann der Kunde kommt: am Vorabend oder am Tag selbst (ohne Angabe: Abfall-Regeln) */
  timing?: 'vortag' | 'tag';
  /** Uhrzeit, ab der der Kunde ansteht */
  remindHour: number;
  customerId: string;
  /** regelmaessige Zahlung / Abo mit Vertragsdaten (fuer "Abo kuendigen") */
  contract?: Contract;
  /** Garantie eines gekauften Gegenstands: Kunde kommt kurz vor Ablauf */
  warranty?: Warranty;
  /** Termine, deren Kunde von Hand geloescht wurde (kommt nicht wieder) */
  dismissed: string[];
  createdAt: number;
}

export interface Warranty {
  /** was gekauft wurde, z. B. "Waschmaschine" */
  item: string;
  store?: string;
  /** Kaufdatum YYYY-MM-DD */
  purchased?: string;
  /** letzter Garantietag YYYY-MM-DD */
  until: string;
  price?: number;
  /** Ausgaben-Kategorie */
  category?: import('./spend').SpendCat;
  /** Quittung als Bild gespeichert (Foto mit taskId "garantie:<seriesId>") */
  hasReceipt?: boolean;
}

/** Erinnerung so viele Tage vor Ablauf der Garantie */
export const WARRANTY_LEAD_DAYS = 7;

export interface Contract {
  /** Anbieter, z. B. "Streamingdienst" */
  provider: string;
  /** Art, z. B. "Streaming" */
  category?: string;
  amount?: number;
  customerNo?: string;
  /** Adresse fuer die Kuendigung */
  email?: string;
  /** gekuendigt am (Zeitpunkt) */
  cancelledAt?: number;
}

/** Kann man diesen Stammkunden kuendigen? Alle wiederkehrenden – ausser Muellabfuhr, Miete und Garantie. */
export function canCancel(s: Series): boolean {
  if (s.warranty) return false;
  if (s.contract?.category === 'Miete') return false;
  return !!(s.rule || s.title);
}

export const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const WEEKDAY_LONG = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

export function dayStart(date: string): number {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).getTime();
}

export function dateKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const isWaste = (s: Series) => !s.rule && !s.title;

/** Passt ein Tag zur Regel? */
export function matches(rule: Rule, d: Date): boolean {
  const wd = ((d.getDay() + 6) % 7) + 1; // 1=Mo … 7=So
  switch (rule.freq) {
    case 'taeglich':
      return true;
    case 'arbeitstage':
      return wd <= 5;
    case 'woechentlich': {
      if (!(rule.weekdays ?? []).includes(wd)) return false;
      if ((rule.every ?? 1) === 1) return true;
      const weeks = Math.floor((dayStart(dateKey(d.getTime())) - mondayOf(dayStart(rule.start))) / (7 * DAY) + 0.01);
      return weeks % 2 === 0;
    }
    case 'monatlich': {
      const want = rule.monthDay ?? 1;
      const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      return d.getDate() === Math.min(want, last);
    }
    case 'jaehrlich':
      if (d.getMonth() + 1 !== rule.month) return false;
      // 29. Februar: in normalen Jahren am 28.
      return d.getDate() === Math.min(rule.day ?? 1, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate());
  }
}

function mondayOf(ts: number): number {
  const d = new Date(ts);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Alle Termine zwischen from und to (Zeitpunkte) */
export function occurrencesOf(s: Series, from: number, to: number): Occurrence[] {
  if (!s.rule) return s.occurrences.filter((o) => dayStart(o.date) + DAY > from && dayStart(o.date) <= to);
  const out: Occurrence[] = [];
  const start = Math.max(dayStart(s.rule.start), dayStart(dateKey(from)));
  for (let t = start; t <= to; t += DAY) {
    const d = new Date(t);
    d.setHours(12); // Zeitumstellung egal
    if (matches(s.rule, d)) out.push({ date: dateKey(d.getTime()), items: [] });
    if (out.length > 400) break;
  }
  return out;
}

/** Ab wann der Kunde ansteht */
export function appearAt(s: Series, o: Occurrence): number {
  if (s.timing === 'tag') return dayStart(o.date) + s.remindHour * HOUR;
  const d = new Date(dayStart(o.date) - DAY / 2);
  d.setHours(s.remindHour, 0, 0, 0);
  return d.getTime();
}

/** Frist: Tonnen muessen frueh draussen sein, sonst Ende des Tages */
export function dueOf(s: Series, o: Occurrence): number {
  // Garantie: Frist ist der letzte Garantietag
  if (s.warranty) return dayStart(s.warranty.until) + DAY - 60_000;
  return dayStart(o.date) + (isWaste(s) ? 7 * HOUR : DAY - 60_000);
}

/** Danach geht der Kunde still wieder (verpasst, ohne Strafe) */
export function expiresAt(s: Series, o: Occurrence): number {
  // Garantie: der Kunde bleibt bis die Garantie abgelaufen ist
  if (s.warranty) return dayStart(s.warranty.until) + DAY + 5 * HOUR;
  return dayStart(o.date) + (isWaste(s) ? 12 * HOUR : DAY + 5 * HOUR);
}

export function itemsText(items: WasteType[]): string {
  return items.map((i) => WASTE[i].label).join(' + ');
}

/** Was an dem Termin zu tun ist */
export function occurrenceLabel(s: Series, o: Occurrence): string {
  return s.title ?? itemsText(o.items);
}

export function occurrenceTitle(s: Series, o: Occurrence): string {
  return s.title ?? `${itemsText(o.items)} rausstellen`;
}

export function nextOccurrences(s: Series, now: number, count = Infinity): Occurrence[] {
  return occurrencesOf(s, now - DAY, now + 366 * DAY)
    .filter((o) => expiresAt(s, o) > now)
    .slice(0, count);
}

/** Regel in Worten, z. B. "Jeden Mittwoch" */
export function ruleText(rule: Rule): string {
  switch (rule.freq) {
    case 'taeglich':
      return 'Jeden Tag';
    case 'arbeitstage':
      return 'Jeden Arbeitstag (Mo–Fr)';
    case 'woechentlich': {
      const days = (rule.weekdays ?? []).slice().sort();
      const names = days.length === 1 ? WEEKDAY_LONG[days[0] - 1] : days.map((d) => WEEKDAYS[d - 1]).join(', ');
      return `${rule.every === 2 ? 'Jeden zweiten' : 'Jeden'} ${names || '…'}`;
    }
    case 'monatlich':
      return (rule.monthDay ?? 1) >= 31 ? 'Am letzten Tag im Monat' : `Jeden ${rule.monthDay ?? 1}. im Monat`;
    case 'jaehrlich':
      return `Jedes Jahr am ${rule.day}. ${MONTHS[(rule.month ?? 1) - 1]}`;
  }
}

export function whenText(s: Series): string {
  const t = `${String(s.remindHour).padStart(2, '0')}:00`;
  return s.timing === 'tag' ? `am Tag selbst ab ${t} Uhr` : `am Vorabend ab ${t} Uhr`;
}

function icsDate(date: string): string {
  return date.replace(/-/g, '');
}

const ICS_DAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];

function rrule(rule: Rule): string {
  switch (rule.freq) {
    case 'taeglich':
      return 'FREQ=DAILY';
    case 'arbeitstage':
      return 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR';
    case 'woechentlich':
      return `FREQ=WEEKLY;INTERVAL=${rule.every ?? 1};BYDAY=${(rule.weekdays ?? [1]).map((d) => ICS_DAYS[d - 1]).join(',')}`;
    case 'monatlich':
      return (rule.monthDay ?? 1) > 28
        ? `FREQ=MONTHLY;BYMONTHDAY=${Array.from({ length: (rule.monthDay ?? 1) - 27 }, (_, i) => 28 + i).join(',')};BYSETPOS=-1`
        : `FREQ=MONTHLY;BYMONTHDAY=${rule.monthDay ?? 1}`;
    case 'jaehrlich':
      return `FREQ=YEARLY;BYMONTH=${rule.month};BYMONTHDAY=${rule.day}`;
  }
}

/** Kalenderdatei mit Erinnerung – das iPhone erinnert dann selbst. */
export function toIcs(s: Series, now: number): string {
  const trigger = s.timing === 'tag' ? `PT${s.remindHour}H` : `-PT${24 - s.remindHour}H`;
  const stamp = new Date(now).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Real-Life-Quest//DE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  const event = (uid: string, date: string, summary: string, desc: string, extra: string[] = []) => {
    const next = new Date(dayStart(date) + DAY + HOUR);
    const end = `${next.getFullYear()}${String(next.getMonth() + 1).padStart(2, '0')}${String(next.getDate()).padStart(2, '0')}`;
    lines.push(
      'BEGIN:VEVENT',
      `UID:${uid}@real-life-quest`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${icsDate(date)}`,
      `DTEND;VALUE=DATE:${end}`,
      ...extra,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${desc}`,
      'TRANSP:TRANSPARENT',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${desc}`,
      `TRIGGER:${trigger}`,
      'END:VALARM',
      'END:VEVENT',
    );
  };
  if (s.rule) {
    const first = nextOccurrences(s, now, 1)[0];
    if (first) event(s.id, first.date, s.title ?? s.name, s.title ?? s.name, [`RRULE:${rrule(s.rule)}`]);
  } else {
    for (const o of nextOccurrences(s, now)) {
      const label = occurrenceLabel(s, o);
      const summary = isWaste(s) ? `🗑 ${label}` : label;
      const desc = isWaste(s) ? `Morgen: ${label} rausstellen${o.shifted ? ' (Feiertagsverschiebung)' : ''}` : label;
      event(`${s.id}-${o.date}`, o.date, summary, desc);
    }
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
