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
  /** YYYY-MM-DD, Tag der Abholung */
  date: string;
  items: WasteType[];
  /** Feiertagsverschiebung */
  shifted?: boolean;
}

export interface Series {
  id: string;
  name: string;
  occurrences: Occurrence[];
  /** Uhrzeit am Vorabend, ab der der Kunde ansteht */
  remindHour: number;
  customerId: string;
  /** Termine, deren Kunde von Hand geloescht wurde (kommt nicht wieder) */
  dismissed: string[];
  createdAt: number;
}

export function dayStart(date: string): number {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).getTime();
}

/** Ab wann der Kunde ansteht: Vorabend zur Erinnerungszeit */
export function appearAt(o: Occurrence, remindHour: number): number {
  const d = new Date(dayStart(o.date) - DAY / 2);
  d.setHours(remindHour, 0, 0, 0);
  return d.getTime();
}

/** Tonnen muessen frueh draussen sein */
export function pickupAt(o: Occurrence): number {
  return dayStart(o.date) + 7 * HOUR;
}

/** Danach geht der Kunde still wieder (verpasst, ohne Strafe) */
export function expiresAt(o: Occurrence): number {
  return dayStart(o.date) + 12 * HOUR;
}

export function itemsText(items: WasteType[]): string {
  return items.map((i) => WASTE[i].label).join(' + ');
}

export function occurrenceTitle(o: Occurrence): string {
  return `${itemsText(o.items)} rausstellen`;
}

export function nextOccurrences(s: Series, now: number, count = Infinity): Occurrence[] {
  return s.occurrences.filter((o) => expiresAt(o) > now).slice(0, count);
}

function icsDate(date: string): string {
  return date.replace(/-/g, '');
}

/** Kalenderdatei mit Erinnerung am Vorabend – das iPhone erinnert dann selbst. */
export function toIcs(s: Series, now: number): string {
  const offsetHours = 24 - s.remindHour;
  const stamp = new Date(now).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Real-Life-Quest//DE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  for (const o of nextOccurrences(s, now)) {
    const next = new Date(dayStart(o.date) + DAY + HOUR);
    const end = `${next.getFullYear()}${String(next.getMonth() + 1).padStart(2, '0')}${String(next.getDate()).padStart(2, '0')}`;
    const title = `🗑 ${itemsText(o.items)}`;
    lines.push(
      'BEGIN:VEVENT',
      `UID:${s.id}-${o.date}@real-life-quest`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${icsDate(o.date)}`,
      `DTEND;VALUE=DATE:${end}`,
      `SUMMARY:${title}`,
      `DESCRIPTION:${occurrenceTitle(o)}${o.shifted ? ' (Feiertagsverschiebung)' : ''}`,
      'TRANSP:TRANSPARENT',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:Morgen: ${itemsText(o.items)} rausstellen`,
      `TRIGGER:-PT${offsetHours}H`,
      'END:VALARM',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
