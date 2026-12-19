// Kern-Datenmodell. Unabhaengig von Oberflaeche, Speicher und Thema.
import type { SpendCat } from './spend';

export type TaskKind = 'rechnung' | 'brief' | 'frist' | 'sonstiges' | 'termin';
export type Effort = 'klein' | 'mittel' | 'gross';
/** wartet = in der Schlange, weg = weggeschickt (im Dschungel), erledigt = bedient */
export type TaskStatus = 'wartet' | 'weg' | 'erledigt';
export type Mood = 'entspannt' | 'wartet' | 'ungeduldig' | 'grummelig';

export interface Task {
  id: string;
  title: string;
  kind: TaskKind;
  effort: Effort;
  /** Fristende als Zeitstempel (ms), immer Ende des Tages */
  dueAt?: number;
  /** Betrag in Euro, z. B. bei Rechnungen */
  amount?: number;
  note?: string;
  /** Ausgaben-Kategorie (Essen, Freizeit, Hobby, Job …) */
  category?: SpendCat;

  status: TaskStatus;
  createdAt: number;
  updatedAt: number;

  /** Wann ein weggeschickter Kunde zurueckkommt */
  snoozedUntil?: number;
  snoozeCount: number;
  /** Gesetzt, wenn der Kunde aus dem Dschungel zurueckgekehrt ist */
  returnedAt?: number;
  /** Von Hand ans Fenster geholt */
  pinnedAt?: number;

  completedAt?: number;
  coinsEarned?: number;

  /** Welche Figur des Themas diesen Kunden darstellt */
  customerId: string;
  /** Woher die Aufgabe kam: 'manual', 'photo', 'series', spaeter z. B. 'email' */
  source: string;

  /** Nur bei Stammkunden: "<serienId>|<YYYY-MM-DD>" */
  seriesKey?: string;
  /** Nur bei Stammkunden: danach geht der Kunde still wieder */
  expiresAt?: number;
  /** Nur beim Wochen-Kunden: die 3 vorgeschlagenen Kunden (IDs) */
  picks?: string[];
  /** Herkunft ausserhalb der App, z. B. "gmail:<id>" (damit nichts doppelt kommt) */
  extId?: string;
}

/** Das, was beim Anlegen/Bearbeiten eingegeben wird – egal aus welcher Quelle. */
export interface TaskDraft {
  title: string;
  kind: TaskKind;
  effort: Effort;
  dueAt?: number;
  amount?: number;
  note?: string;
  category?: SpendCat;
}

export interface Reward {
  base: number;
  tip: number;
  total: number;
}

/** Ein Foto zu einem Kunden. Es wird nur die bereits geschwaerzte Fassung gespeichert. */
export interface Photo {
  id: string;
  taskId: string;
  blob: Blob;
  width: number;
  height: number;
  createdAt: number;
}
