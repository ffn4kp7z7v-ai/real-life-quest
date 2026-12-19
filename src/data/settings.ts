import { useCallback, useState } from 'react';
import type { Fixture } from '../domain/deco';

// Geraete-Einstellungen (nur auf diesem Handy, im Browser-Speicher)
export interface Settings {
  /** Seite der runden Knoepfe (＋ und 📷) */
  buttonSide: 'right' | 'left';
  /** Animationen (Wellen, Palmen, Kunden) an oder aus */
  motion: boolean;
  /** Wo Kalender, Glas und Zettel im Laden stehen (Platz-IDs) */
  layout: Partial<Record<Fixture, string>>;
  /** gewaehlter Laden (Thema) */
  theme: string;
  /** Tutorial: aktueller Schritt und ob es durch ist */
  tutorialStep: number;
  tutorialDone: boolean;
  /** Name fuer Kuendigungsschreiben (nur auf diesem Handy) */
  name: string;
  /** Wochen-Kunde: an diesem Wochentag (1=Mo … 7=So) kommt er mit dem Wochenplan */
  planDay: number;
  /** Post-Tag: an diesem Wochentag kommen die gesammelten E-Mails als Kunden */
  mailDay: number;
  /** Wochenrueckblick dieser Woche schon angeschaut (Wochen-Kennung) */
  reviewSeen?: string;
  /** Gmail-Verbindung (der Zugangsschluessel selbst wird nie gespeichert) */
  gmail?: { clientId?: string; connected?: boolean; lastCheck?: number };
}

const KEY = 'rlq-settings';
const DEFAULTS: Settings = { buttonSide: 'right', motion: true, layout: {}, theme: 'jungle-cafe', tutorialStep: 0, tutorialDone: false, name: '', planDay: 1, mailDay: 6 };

function load(): Settings {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return DEFAULTS;
  }
}

export function useSettings(): [Settings, (patch: Partial<Settings>) => void] {
  const [settings, setSettings] = useState<Settings>(load);
  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((s) => {
      const next = { ...s, ...patch };
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);
  return [settings, update];
}
