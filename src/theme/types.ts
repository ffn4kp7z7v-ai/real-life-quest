import type { Mood, TaskKind } from '../domain/types';

export interface Customer {
  id: string;
  name: string;
  emoji: string;
}

/** Alles, was ein Thema ausmacht. Neue Themen = neue Datei dieser Form. */
export interface Theme {
  id: string;
  shopName: string;
  tagline: string;
  currency: { name: string; emoji: string };
  customers: Customer[];
  /** Figur fuer Stammkunden (wiederkehrende Termine) */
  regular: Customer;
  regularLines: { evening: string; today: string };
  /** Was ein Kunde je Aufgaben-Art "bestellt" */
  orders: Record<TaskKind, { name: string; emoji: string }>;
  kindLabels: Record<TaskKind, string>;
  moodLabels: Record<Mood, string>;
  moodEmoji: Record<Mood, string>;
  /** Saetze am Fenster. {order} und {title} werden ersetzt. */
  moodLines: Record<Mood, string[]>;
  servedLines: string[];
  snoozedLines: string[];
  returnedLine: string;
  emptyQueue: { titles: Record<'tag' | 'morgen' | 'abend' | 'nacht', string>; text: string };
  awayPlace: string;
  decorations: string[];
  colors: Record<string, string>;
}
