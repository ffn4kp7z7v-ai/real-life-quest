// Brief-Vorlagen: fertig formulierte Schreiben, die man nur noch abschickt.
import { euro } from './spend';

export type LetterId = 'widerspruch' | 'raten' | 'frist' | 'kopie';

export interface LetterInput {
  /** worum es geht, z. B. "Stromrechnung" */
  topic: string;
  /** an wen (Firma/Amt) */
  to: string;
  ref?: string;
  amount?: number;
  name: string;
  /** Ratenzahlung: Rate pro Monat */
  rate?: number;
  /** Fristverlaengerung: neues Datum (TT.MM.JJJJ) */
  until?: string;
  today: string;
}

export const LETTERS: { id: LetterId; emoji: string; label: string; hint: string }[] = [
  { id: 'widerspruch', emoji: '✋', label: 'Widerspruch', hint: 'Rechnung oder Bescheid stimmt nicht' },
  { id: 'raten', emoji: '🧩', label: 'Ratenzahlung', hint: 'Betrag lieber in Raten zahlen' },
  { id: 'frist', emoji: '⏳', label: 'Mehr Zeit bitten', hint: 'Frist verlängern lassen' },
  { id: 'kopie', emoji: '📄', label: 'Unterlagen anfordern', hint: 'Kopie von Rechnung/Vertrag erbitten' },
];

export function letter(id: LetterId, i: LetterInput): { subject: string; body: string } {
  const ref = i.ref ? `\n${/^\d/.test(i.ref) ? 'Kunden-/Aktenzeichen' : 'Zeichen'}: ${i.ref}` : '';
  const sum = i.amount !== undefined ? ` über ${euro(i.amount)}` : '';
  const sign = `\n\nMit freundlichen Grüßen\n${i.name || '[Dein Name]'}`;
  const hello = `Sehr geehrte Damen und Herren,\n\n`;
  switch (id) {
    case 'widerspruch':
      return {
        subject: `Widerspruch: ${i.topic}${i.ref ? ` (${i.ref})` : ''}`,
        body:
          `${hello}hiermit widerspreche ich Ihrem Schreiben „${i.topic}“${sum}.${ref}\n\n` +
          `Begründung: [kurz eintragen, z. B. „Der Betrag ist zu hoch“ oder „Die Leistung habe ich nicht erhalten“]\n\n` +
          `Bitte prüfen Sie den Vorgang und senden Sie mir eine korrigierte Fassung. Bis zur Klärung bitte ich, ` +
          `von Mahnungen und weiteren Schritten abzusehen.\n\nBitte bestätigen Sie mir den Eingang dieses Widerspruchs.${sign}`,
      };
    case 'raten': {
      const rate = i.rate ? ` von ${euro(i.rate)}` : '';
      const months = i.rate && i.amount ? ` (also in etwa ${Math.ceil(i.amount / i.rate)} Monaten)` : '';
      return {
        subject: `Bitte um Ratenzahlung: ${i.topic}${i.ref ? ` (${i.ref})` : ''}`,
        body:
          `${hello}vielen Dank für Ihr Schreiben „${i.topic}“${sum}.${ref}\n\n` +
          `Leider kann ich den Betrag nicht auf einmal bezahlen. Ich bitte Sie daher um eine Ratenzahlung mit ` +
          `monatlichen Raten${rate}${months}. Die erste Rate kann ich sofort nach Ihrer Zusage überweisen.\n\n` +
          `Bitte teilen Sie mir mit, ob Sie einverstanden sind.${sign}`,
      };
    }
    case 'frist':
      return {
        subject: `Bitte um Fristverlängerung: ${i.topic}${i.ref ? ` (${i.ref})` : ''}`,
        body:
          `${hello}in der Angelegenheit „${i.topic}“ bitte ich um eine Verlängerung der Frist` +
          `${i.until ? ` bis zum ${i.until}` : ' um zwei Wochen'}.${ref}\n\n` +
          `Ich brauche noch etwas Zeit, um die nötigen Unterlagen zusammenzustellen. Vielen Dank für Ihr Verständnis.${sign}`,
      };
    case 'kopie':
      return {
        subject: `Bitte um Unterlagen: ${i.topic}${i.ref ? ` (${i.ref})` : ''}`,
        body:
          `${hello}bitte senden Sie mir zu „${i.topic}“ eine Kopie der Rechnung bzw. des Vertrags und eine ` +
          `Aufstellung der bisherigen Zahlungen zu.${ref}\n\nVielen Dank!${sign}`,
      };
  }
}
