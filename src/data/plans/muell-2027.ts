// Abfallkalender 2027 (Abfuhrbezirk der Nutzerin).
// Von Hand aus dem Foto des Papierkalenders übertragen. "!" = Feiertagsverschiebung.
// H = Hausmüll, V = 40-Liter-Behälter (vierwöchentlich), G = Glas, P = Papier,
// Y = Gelber Sack, B = Biotonne
import type { WasteType } from '../../domain/series';

const CODES: Record<string, WasteType> = { H: 'hausmuell', V: 'liter40', G: 'glas', P: 'papier', Y: 'gelb', B: 'bio' };

const RAW = `
01-05 G; 01-06 H V; 01-07 B; 01-20 H; 01-21 B; 01-26 P; 01-28 Y
02-02 G; 02-03 H V; 02-04 B; 02-17 H; 02-18 B; 02-23 P; 02-25 Y
03-02 G; 03-03 H V; 03-04 B; 03-17 H; 03-18 B; 03-22 P!; 03-25 Y; 03-31 G!
04-01 H V!; 04-02 B!; 04-14 H; 04-15 B; 04-20 P; 04-22 Y; 04-27 G; 04-28 H V; 04-29 B
05-12 H; 05-13 B; 05-19 P!; 05-21 Y!; 05-25 G; 05-26 H V; 05-27 B
06-09 H; 06-10 B; 06-15 P; 06-17 Y; 06-22 G; 06-23 H V; 06-24 B
07-07 H; 07-08 B; 07-13 P; 07-15 Y; 07-20 G; 07-21 H V; 07-22 B
08-04 H; 08-05 B; 08-10 P; 08-12 Y; 08-17 G; 08-18 H V; 08-19 B
09-01 H; 09-02 B; 09-07 P; 09-09 Y; 09-14 G; 09-15 H V; 09-16 B; 09-29 H; 09-30 B
10-05 P; 10-07 Y; 10-12 G; 10-13 H V; 10-14 B; 10-27 H; 10-28 B
11-02 P; 11-04 Y; 11-09 G; 11-10 H V; 11-11 B; 11-24 H; 11-25 B; 11-30 P
12-02 Y; 12-07 G; 12-08 H V; 12-09 B; 12-22 H; 12-23 B; 12-28 P; 12-30 Y
`;

export const muell2027 = {
  name: 'Müllabfuhr',
  occurrences: RAW.split(/[;\n]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((entry) => {
      const [md, ...codes] = entry.split(/\s+/);
      const shifted = entry.includes('!');
      return {
        date: `2027-${md}`,
        items: codes.map((c) => CODES[c.replace('!', '')]),
        shifted,
      };
    }),
};
