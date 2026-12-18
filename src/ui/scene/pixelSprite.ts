// Macht aus einer gezeichneten Neon-Figur ein echtes Pixel-Sprite:
// 4-fach rastern, pro 4x4-Block die haeufigste Farbe nehmen (klare Palette statt Kantenmatsch),
// dann 1-px-Kontur, Licht oben links und Schatten unten rechts – wie handgesetzte Pixel.
export const SPRITE_W = 72;
export const SPRITE_H = 108;
const UP = 3;
const OUTLINE: [number, number, number] = [13, 8, 32];

const cache = new Map<string, string>();
const pending = new Map<string, Promise<string>>();

export function spriteFor(id: string): string | undefined {
  return cache.get(id);
}

export function makeSprite(id: string, svgMarkup: string): Promise<string> {
  const hit = cache.get(id);
  if (hit) return Promise.resolve(hit);
  const wait = pending.get(id);
  if (wait) return wait;
  const job = new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const url = rasterize(img);
        cache.set(id, url);
        resolve(url);
      } catch (e) {
        reject(e);
      }
    };
    img.onerror = reject;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgMarkup);
  });
  pending.set(id, job);
  return job;
}

function rasterize(img: HTMLImageElement): string {
  const bw = SPRITE_W * UP;
  const bh = SPRITE_H * UP;
  const big = document.createElement('canvas');
  big.width = bw;
  big.height = bh;
  const bg = big.getContext('2d', { willReadFrequently: true })!;
  bg.drawImage(img, 0, 0, bw, bh);
  const src = bg.getImageData(0, 0, bw, bh).data;

  // 1) Blockweise Mehrheitsfarbe
  const W = SPRITE_W;
  const H = SPRITE_H;
  const col = new Array<[number, number, number] | null>(W * H).fill(null);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const votes = new Map<number, { n: number; r: number; g: number; b: number }>();
      let solid = 0;
      for (let j = 0; j < UP; j++) {
        for (let i = 0; i < UP; i++) {
          const k = ((y * UP + j) * bw + (x * UP + i)) * 4;
          if (src[k + 3] < 140) continue;
          solid++;
          const key = ((src[k] >> 4) << 8) | ((src[k + 1] >> 4) << 4) | (src[k + 2] >> 4);
          const v = votes.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
          v.n++;
          v.r += src[k];
          v.g += src[k + 1];
          v.b += src[k + 2];
          votes.set(key, v);
        }
      }
      if (solid < (UP * UP) / 2) continue;
      let best = { n: 0, r: 0, g: 0, b: 0 };
      for (const v of votes.values()) if (v.n > best.n) best = v;
      col[y * W + x] = [best.r / best.n, best.g / best.n, best.b / best.n];
    }
  }

  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= W || y >= H ? null : col[y * W + x]);
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const g = out.getContext('2d')!;
  const px = g.createImageData(W, H);
  const put = (x: number, y: number, c: [number, number, number]) => {
    const k = (y * W + x) * 4;
    px.data[k] = Math.round(Math.max(0, Math.min(255, c[0])));
    px.data[k + 1] = Math.round(Math.max(0, Math.min(255, c[1])));
    px.data[k + 2] = Math.round(Math.max(0, Math.min(255, c[2])));
    px.data[k + 3] = 255;
  };
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const c = at(x, y);
      if (!c) {
        // 2) Kontur um jede Flaeche
        if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) put(x, y, OUTLINE);
        continue;
      }
      // 3) Licht oben links, Schatten unten rechts
      const lit = !at(x, y - 1) || !at(x - 1, y);
      const dark = !at(x, y + 1) || !at(x + 1, y);
      if (lit && !dark) put(x, y, [c[0] + (255 - c[0]) * 0.28, c[1] + (255 - c[1]) * 0.28, c[2] + (255 - c[2]) * 0.28]);
      else if (dark && !lit) put(x, y, [c[0] * 0.68, c[1] * 0.68, c[2] * 0.78]);
      else put(x, y, c);
    }
  }
  g.putImageData(px, 0, 0);
  return out.toDataURL('image/png');
}
