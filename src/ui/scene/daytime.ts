// Tageszeit für den Meerblick: Sonnenaufgang, Tag, Sonnenuntergang, Nacht.
// Sonnenzeiten werden für die Mitte Deutschlands berechnet (kein Standort nötig).
export type Phase = 'nacht' | 'morgen' | 'tag' | 'abend';

const LAT = 51;
const LON = 10;
const RAD = Math.PI / 180;

/** Sonnenaufgang und -untergang (ms, UTC) für den Tag von `now`. */
export function sunTimes(now: Date): { rise: number; set: number } {
  const start = Date.UTC(now.getFullYear(), 0, 0);
  const n = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - start) / 86400000);
  const decl = 23.44 * Math.sin((2 * Math.PI * (284 + n)) / 365);
  const b = (2 * Math.PI * (n - 81)) / 364;
  const eot = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b); // Minuten
  const cosH =
    (Math.sin(-0.833 * RAD) - Math.sin(LAT * RAD) * Math.sin(decl * RAD)) /
    (Math.cos(LAT * RAD) * Math.cos(decl * RAD));
  const h = Math.acos(Math.max(-1, Math.min(1, cosH))) / RAD / 15; // Stunden
  const noon = 12 - LON / 15 - eot / 60; // UTC-Stunden
  const day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return { rise: day + (noon - h) * 3600000, set: day + (noon + h) * 3600000 };
}

const MIN = 60000;

export function phaseAt(now: Date): Phase {
  const { rise, set } = sunTimes(now);
  const t = now.getTime();
  if (t < rise - 40 * MIN || t > set + 40 * MIN) return 'nacht';
  if (t < rise + 60 * MIN) return 'morgen';
  if (t > set - 60 * MIN) return 'abend';
  return 'tag';
}
