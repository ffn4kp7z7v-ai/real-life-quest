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
}

const KEY = 'rlq-settings';
const DEFAULTS: Settings = { buttonSide: 'right', motion: true, layout: {}, theme: 'jungle-cafe' };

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
