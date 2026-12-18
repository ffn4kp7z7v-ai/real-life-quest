import { cityTheme } from './city';
import { cyberTheme } from './cyber';
import { farmTheme } from './farm';
import { jungleTheme } from './jungle';
import type { Customer, Theme } from './types';

export const themes: Theme[] = [jungleTheme, cyberTheme, cityTheme, farmTheme];

/** Das gerade gewaehlte Thema. Wird von der App per setTheme gesetzt (live gebunden). */
export let theme: Theme = jungleTheme;

export function setTheme(id: string | undefined): Theme {
  theme = themes.find((t) => t.id === id) ?? jungleTheme;
  return theme;
}

/**
 * Figur zu einer gespeicherten Kunden-ID im aktuellen Thema.
 * Kunden aus einem anderen Thema werden auf die Figur an gleicher Stelle abgebildet,
 * Stammkunden auf den Stammkunden – so "verwandeln" sich alle beim Themenwechsel.
 */
export function customerOf(id: string, t: Theme = theme): Customer {
  if (id === t.regular.id) return t.regular;
  const own = t.customers.find((c) => c.id === id);
  if (own) return own;
  for (const other of themes) {
    if (other.regular.id === id) return t.regular;
    const i = other.customers.findIndex((c) => c.id === id);
    if (i >= 0) return t.customers[i % t.customers.length];
  }
  return t.customers[0];
}

/** Immer derselbe Satz fuer denselben Kunden (keine zappelnden Texte bei jedem Rendern) */
export function pickStable<T>(list: T[], seed: string): T {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return list[Math.abs(h) % list.length];
}

export function fill(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? '');
}
