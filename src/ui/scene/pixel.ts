// Neon-Bar im Pixel-Stil ("Skyline-Terminal"): alles wird auf kleinen Leinwaenden
// Pixel fuer Pixel gezeichnet und als Bild verwendet. Ergebnisse werden zwischengespeichert.
import type { Phase } from './daytime';

const S = 4; // ein Pixel = 4x4 Bildpunkte
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

const FONT: Record<string, string[]> = {
  '2': ['110', '001', '010', '100', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '7': ['111', '001', '010', '010', '010'],
  '/': ['001', '001', '010', '100', '100'],
  B: ['110', '101', '110', '101', '110'],
  A: ['010', '101', '111', '101', '101'],
  R: ['110', '101', '110', '101', '101'],
  N: ['101', '111', '111', '101', '101'],
  O: ['010', '101', '101', '101', '010'],
  E: ['111', '100', '110', '100', '111'],
  M: ['101', '111', '111', '101', '101'],
  I: ['111', '010', '010', '010', '111'],
  '>': ['100', '010', '001', '010', '100'],
  _: ['000', '000', '000', '000', '111'],
  ' ': ['00', '00', '00', '00', '00'],
};

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w * S;
  c.height = h * S;
  const g = c.getContext('2d')!;
  const r = (x: number, y: number, ww: number, hh: number, col: string) => {
    g.fillStyle = col;
    g.fillRect(Math.round(x) * S, Math.round(y) * S, Math.round(ww) * S, Math.round(hh) * S);
  };
  const p = (x: number, y: number, col: string) => r(x, y, 1, 1, col);
  const grad = (x: number, y: number, ww: number, hh: number, cols: string[]) => {
    for (let j = 0; j < hh; j++) {
      const t = (j / Math.max(1, hh - 1)) * (cols.length - 1);
      const k = Math.floor(t);
      const f = t - k;
      for (let i = 0; i < ww; i++) {
        const pick = f * 16 > BAYER[(y + j) % 4][(x + i) % 4] ? Math.min(k + 1, cols.length - 1) : k;
        p(x + i, y + j, cols[pick]);
      }
    }
  };
  const circ = (cx: number, cy: number, rad: number, col: string) => {
    for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) if (x * x + y * y <= rad * rad + rad * 0.6) p(cx + x, cy + y, col);
  };
  const alpha = (a: number, fn: () => void) => {
    g.globalAlpha = a;
    fn();
    g.globalAlpha = 1;
  };
  const text = (s: string, x: number, y: number, col: string) => {
    let cx = x;
    for (const ch of s) {
      const f = FONT[ch];
      if (f) f.forEach((row, j) => [...row].forEach((b, i) => b === '1' && p(cx + i, y + j, col)));
      cx += (f ? f[0].length : 2) + 1;
    }
  };
  return { c, r, p, grad, circ, alpha, text };
}

const cache = new Map<string, string>();
function memo(key: string, draw: () => HTMLCanvasElement): string {
  if (typeof document === 'undefined') return '';
  let url = cache.get(key);
  if (!url) {
    url = draw().toDataURL('image/png');
    cache.set(key, url);
  }
  return url;
}

// ---------- Aussicht: Megastadt von einem Dach aus ----------
const SKY: Record<Phase, string[]> = {
  tag: ['#6f8a94', '#9fb0a8', '#d8c98e', '#e8d79a'],
  morgen: ['#2a1a48', '#7a2a6a', '#e0607a', '#ffb07a'],
  abend: ['#2a0f3a', '#6a1d5a', '#c2366a', '#ff7a5a', '#ffb36a'],
  nacht: ['#05060f', '#0b1028', '#1a1240', '#2e1650'],
};
const FAR: Record<Phase, string> = { tag: '#7f8c8c', morgen: '#4a2050', abend: '#3a1544', nacht: '#140c2a' };
const NEAR: Record<Phase, string> = { tag: '#3e4a50', morgen: '#22102e', abend: '#170a22', nacht: '#0a0716' };
const LIT = ['#ffd14a', '#3ef2ff', '#ff3ec8', '#fff2a8', '#3dff9a'];

export const VIEW_W = 90;
export const VIEW_H = 100;
/** Hoehe der Schwebebahn-Schiene (Anteil der Bildhoehe) */
export const TRACK_Y = 30 / VIEW_H;

export function pixelView(phase: Phase): string {
  return memo(`view-${phase}`, () => {
    const P = canvas(VIEW_W, VIEW_H);
    const R = rng(21);
    const night = phase === 'nacht';
    const lightChance = night ? 0.55 : phase === 'tag' ? 0.12 : 0.35;
    P.grad(0, 0, VIEW_W, 70, SKY[phase]);
    // Sterne / Sonne / Mond
    if (night) {
      for (let i = 0; i < 40; i++) P.p(R() * VIEW_W, R() * 40, R() > 0.7 ? '#ffffff' : '#8a8ac8');
      P.circ(70, 14, 5, '#e8e4ff');
      P.circ(72, 12, 4, SKY.nacht[0]);
    } else if (phase === 'tag') {
      P.alpha(0.5, () => P.circ(24, 16, 9, '#fff6d0'));
      P.circ(24, 16, 6, '#fff6d0');
      for (let j = 0; j < 4; j++) P.alpha(0.35, () => P.r(0, 30 + j * 6, VIEW_W, 2, '#d8c98e'));
    } else {
      const sx = phase === 'abend' ? 46 : 22;
      P.circ(sx, 46, 13, '#ffd86a');
      for (let j = 0; j < 6; j++) P.r(sx - 14, 40 + j * 3, 29, 1, j % 2 ? '#ff7a5a' : '#c2366a');
    }
    // Wolken-/Smogbaender
    for (let j = 0; j < 3; j++) P.alpha(0.25, () => P.r(R() * 40 - 10, 20 + j * 11, 50 + R() * 30, 2, night ? '#3a2a6a' : '#ffffff'));
    // ferne Skyline
    for (let x = 0; x < VIEW_W; x += 3) {
      const h = 10 + Math.floor(R() * 24);
      P.r(x, 66 - h, 3, h + 4, FAR[phase]);
      if (night && R() > 0.5) P.p(x + 1, 66 - h + 3, '#ff3ec8');
    }
    // Megaturm mit Antenne
    P.r(60, 14, 10, 60, NEAR[phase]);
    P.r(62, 10, 6, 4, NEAR[phase]);
    P.r(64, 2, 2, 8, NEAR[phase]);
    P.p(64, 1, '#ff3030');
    P.p(65, 1, '#ff3030');
    for (let y = 18; y < 66; y += 3) for (let x = 61; x < 69; x += 2) if (R() < lightChance) P.p(x, y, LIT[Math.floor(R() * 5)]);
    // Hologramm-Werbung am Turm
    P.alpha(0.85, () => P.r(52, 24, 8, 12, '#0a3a4a'));
    P.r(52, 24, 8, 1, '#3ef2ff');
    P.r(52, 35, 8, 1, '#3ef2ff');
    for (let j = 0; j < 4; j++) P.r(54, 27 + j * 2, 2 + ((j * 3) % 4), 1, '#9ff8ff');
    // nahe Hochhaeuser
    const near = [
      [0, 36, 14],
      [15, 44, 11],
      [27, 40, 12],
      [40, 48, 10],
      [72, 38, 18],
    ];
    for (const [x, top, w] of near) {
      P.r(x, top, w, 74 - top, NEAR[phase]);
      P.r(x, top, w, 1, phase === 'tag' ? '#56646a' : '#2a1a3a');
      for (let y = top + 3; y < 70; y += 3) for (let i = x + 1; i < x + w - 1; i += 2) if (R() < lightChance) P.p(i, y, LIT[Math.floor(R() * 5)]);
    }
    // Leuchtreklame (vertikal) am linken Haus
    P.r(10, 40, 3, 16, '#1a0d24');
    for (let j = 0; j < 5; j++) P.r(11, 42 + j * 3, 1, 2, night || phase === 'abend' ? '#ff3ec8' : '#a0506a');
    // Schwebebahn-Schiene mit Pfeilern
    P.r(0, 30, VIEW_W, 1, '#0a0612');
    for (let x = 6; x < VIEW_W; x += 22) P.r(x, 31, 1, 6, '#0a0612');
    // Dachkante mit Gelaender (hier stehen die Kunden)
    P.grad(0, 74, VIEW_W, 26, ['#2a323c', '#1d242c', '#151a20']);
    for (let x = 0; x < VIEW_W; x += 4) P.r(x, 76 + ((x / 4) % 2), 2, 1, '#3a4652');
    P.r(0, 70, VIEW_W, 1, '#8a96a4');
    P.r(0, 73, VIEW_W, 1, '#56626e');
    for (let x = 2; x < VIEW_W; x += 9) P.r(x, 70, 1, 4, '#8a96a4');
    // Pfuetzen mit Lichtspiegelung
    for (let i = 0; i < 8; i++) P.alpha(0.6, () => P.r(R() * VIEW_W, 82 + R() * 14, 3 + R() * 5, 1, LIT[i % 5]));
    // Bildschirm-Streifen
    for (let y = 0; y < VIEW_H; y += 2) P.alpha(0.1, () => P.r(0, y, VIEW_W, 1, '#000000'));
    return P.c;
  });
}

/** Wagen der Schwebebahn (faehrt per CSS durchs Bild) */
export function pixelTrain(): string {
  return memo('train', () => {
    const P = canvas(18, 5);
    P.r(0, 0, 18, 4, '#d8dce8');
    P.r(1, 1, 16, 1, '#3ef2ff');
    P.r(0, 3, 18, 1, '#8a96a4');
    P.p(0, 1, '#ffd14a');
    P.r(4, 4, 2, 1, '#0a0612');
    P.r(12, 4, 2, 1, '#0a0612');
    return P.c;
  });
}

/** Fliegendes Auto */
export function pixelCar(): string {
  return memo('car', () => {
    const P = canvas(8, 3);
    P.r(1, 0, 5, 1, '#9fb4c8');
    P.r(0, 1, 8, 1, '#c8ccd8');
    P.p(7, 1, '#ff3030');
    P.p(0, 2, '#3ef2ff');
    P.p(7, 2, '#3ef2ff');
    return P.c;
  });
}

// ---------- Dach: Rohre, Klimageraet, Antenne, Kabel mit Lampen ----------
export function pixelRoof(): string {
  return memo('roof', () => {
    const P = canvas(104, 26);
    P.r(0, 0, 104, 21, '#0c1820');
    // grosses Rohr
    P.r(0, 2, 104, 4, '#3a4a56');
    P.r(0, 2, 104, 1, '#6a7c8a');
    P.r(0, 5, 104, 1, '#22303a');
    for (let x = 6; x < 104; x += 18) P.r(x, 1, 2, 6, '#56687a');
    // Klimageraet mit Luefter
    P.r(4, 8, 20, 12, '#4a5866');
    P.r(4, 8, 20, 1, '#7a8a98');
    for (let y = 10; y < 19; y += 2) P.r(6, y, 8, 1, '#2a3440');
    P.circ(19, 14, 4, '#2a3440');
    P.circ(19, 14, 1, '#8a96a4');
    P.r(17, 14, 5, 1, '#56626e');
    P.r(19, 12, 1, 5, '#56626e');
    // Terminal-Anzeige "24/7"
    P.r(44, 8, 17, 9, '#031a12');
    P.r(44, 8, 17, 1, '#3dff9a');
    P.r(44, 16, 17, 1, '#3dff9a');
    P.text('24/7', 46, 10, '#3dff9a');
    // haengende Kabel mit Lampen
    for (let x = 26; x <= 42; x++) P.p(x, 9 + Math.round(Math.sin(((x - 26) / 16) * Math.PI) * 4), '#05090c');
    for (let x = 62; x <= 84; x++) P.p(x, 9 + Math.round(Math.sin(((x - 62) / 22) * Math.PI) * 5), '#05090c');
    [
      [30, '#ffd14a'],
      [38, '#3ef2ff'],
      [67, '#ff3ec8'],
      [73, '#ffd14a'],
      [79, '#3dff9a'],
    ].forEach(([x, col]) => {
      const xx = x as number;
      const y = xx < 50 ? 9 + Math.round(Math.sin(((xx - 26) / 16) * Math.PI) * 4) : 9 + Math.round(Math.sin(((xx - 62) / 22) * Math.PI) * 5);
      P.r(xx, y + 1, 2, 2, col as string);
      P.alpha(0.3, () => P.r(xx - 1, y, 4, 4, col as string));
    });
    // Satellitenschuessel + Antenne
    P.r(88, 10, 8, 2, '#8a96a4');
    P.r(89, 12, 6, 2, '#6a7682');
    P.r(91, 14, 2, 6, '#3a4652');
    P.r(99, 0, 1, 20, '#56626e');
    P.r(97, 6, 5, 1, '#56626e');
    P.p(99, 0, '#ff3030');
    // Warnstreifen
    for (let x = 0; x < 104; x++) for (let y = 21; y < 26; y++) P.p(x, y, (x + y) % 6 < 3 ? '#ffd14a' : '#14181c');
    P.r(0, 20, 104, 1, '#05090c');
    return P.c;
  });
}

// ---------- Wand-Kachel: Metallplatten, Lueftung, Rohr, LEDs ----------
export function pixelWall(): string {
  return memo('wall', () => {
    const P = canvas(24, 36);
    P.r(0, 0, 24, 36, '#16222c');
    // Platten
    for (const [x, y, w, h] of [
      [0, 0, 12, 18],
      [12, 0, 12, 18],
      [0, 18, 12, 18],
      [12, 18, 12, 18],
    ]) {
      P.r(x, y, w, h, '#1c2a36');
      P.r(x, y, w, 1, '#2a3c4a');
      P.r(x, y, 1, h, '#2a3c4a');
      P.r(x + w - 1, y, 1, h, '#101820');
      P.r(x, y + h - 1, w, 1, '#101820');
      P.p(x + 2, y + 2, '#56687a');
      P.p(x + w - 3, y + 2, '#56687a');
      P.p(x + 2, y + h - 3, '#56687a');
      P.p(x + w - 3, y + h - 3, '#56687a');
    }
    // Lueftungsschlitze
    for (let j = 0; j < 4; j++) P.r(3, 6 + j * 2, 6, 1, '#0a1016');
    // LED-Leiste
    P.r(15, 23, 6, 3, '#0a1016');
    P.p(16, 24, '#3dff9a');
    P.p(18, 24, '#ffd14a');
    P.p(20, 24, '#ff3030');
    // Aufkleber
    P.r(3, 25, 5, 5, '#ff3ec8');
    P.r(4, 26, 3, 1, '#ffd0ea');
    P.r(4, 28, 2, 1, '#ffd0ea');
    // senkrechtes Rohr
    P.r(21, 0, 2, 36, '#3a4a56');
    P.r(21, 0, 1, 36, '#56687a');
    P.r(20, 12, 4, 2, '#22303a');
    return P.c;
  });
}

// ---------- Tisch-Kachel: Paneel mit Schlitzen und Mini-Anzeige ----------
export function pixelTable(): string {
  return memo('table', () => {
    const P = canvas(30, 20);
    P.r(0, 0, 30, 20, '#121c24');
    P.r(1, 1, 28, 18, '#1a2630');
    P.r(1, 1, 28, 1, '#2a3a46');
    P.r(1, 18, 28, 1, '#0a1016');
    for (let j = 0; j < 3; j++) P.r(4, 5 + j * 2, 10, 1, '#0a1016');
    P.r(18, 4, 8, 6, '#031a12');
    P.r(19, 7, 1, 2, '#3dff9a');
    P.r(21, 6, 1, 3, '#3dff9a');
    P.r(23, 5, 1, 4, '#3dff9a');
    P.p(4, 14, '#ffd14a');
    P.p(6, 14, '#3dff9a');
    return P.c;
  });
}
