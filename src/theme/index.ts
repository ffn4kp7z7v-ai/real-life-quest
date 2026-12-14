import { jungleTheme } from './jungle';
import type { Customer, Theme } from './types';

// Aktuell gibt es ein Thema. Weitere Themen werden hier eingetragen.
export const themes: Record<string, Theme> = { [jungleTheme.id]: jungleTheme };
export const theme: Theme = jungleTheme;

export function customerOf(id: string): Customer {
  if (id === theme.regular.id) return theme.regular;
  return theme.customers.find((c) => c.id === id) ?? theme.customers[0];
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
