// Strohdach, gezeichnet (keine Fotos). Halme werden einmalig zufaellig, aber gleichbleibend erzeugt.
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

const STRAW = ['#b8935c', '#a07a45', '#cfae74', '#8c6a3c', '#d9bc85'];

function strands() {
  const r = rng(42);
  const out: { x1: number; y1: number; x2: number; y2: number; c: string; w: number }[] = [];
  // Unterer, ausgefranster Rand
  for (let x = -6; x <= 406; x += 2.2) {
    const y1 = 34 + r() * 10;
    out.push({ x1: x, y1, x2: x + (r() - 0.5) * 6, y2: 60 + r() * 18, c: STRAW[Math.floor(r() * STRAW.length)], w: 1.6 + r() * 1.4 });
  }
  // Struktur auf der Dachflaeche
  for (let i = 0; i < 160; i++) {
    const x = r() * 400;
    const y = 4 + r() * 34;
    out.push({ x1: x, y1: y, x2: x + (r() - 0.5) * 8, y2: y + 8 + r() * 8, c: STRAW[Math.floor(r() * STRAW.length)], w: 1.2 + r() });
  }
  return out;
}

const STRANDS = strands();

export function Roof() {
  return (
    <svg className="roof" viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true">
      <path d="M14 0 H386 L400 46 Q200 52 0 46 Z" fill="#9c7a48" />
      {STRANDS.map((s, i) => (
        <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={s.c} strokeWidth={s.w} strokeLinecap="round" />
      ))}
      {/* Bambus-Querlatten, die das Stroh halten */}
      <rect x="10" y="12" width="380" height="3.5" rx="1.7" fill="#6e5230" opacity="0.8" />
      <rect x="4" y="28" width="392" height="3.5" rx="1.7" fill="#6e5230" opacity="0.8" />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={20 + i * 45} y="-2" width="5" height="9" rx="2" fill="#7a5a33" />
      ))}
    </svg>
  );
}
