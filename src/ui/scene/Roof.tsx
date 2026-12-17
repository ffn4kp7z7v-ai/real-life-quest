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

/** Neon-Bar: Blechdach mit Leuchtroehren und Kabeln */
export function NeonRoof() {
  return (
    <svg className="roof" viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true">
      <path d="M8 4 H392 L400 44 H0 Z" fill="#23202e" />
      {Array.from({ length: 20 }, (_, i) => (
        <path key={i} d={`M${12 + i * 20} 6 L${8 + i * 20.4} 44`} stroke="#353042" strokeWidth="8" />
      ))}
      <rect x="0" y="40" width="400" height="7" fill="#3a3548" />
      <rect x="4" y="47" width="392" height="4" rx="2" fill="#ff3ec8" className="neon-tube" />
      <rect x="4" y="53" width="392" height="2.5" rx="1.2" fill="#3ef2ff" className="neon-tube" opacity="0.9" />
      <path d="M30 51 q 30 20 70 6 M250 51 q 40 18 90 2" stroke="#15131c" strokeWidth="2" fill="none" />
      {[60, 200, 340].map((x) => (
        <g key={x}>
          <rect x={x - 4} y="44" width="8" height="10" fill="#15131c" />
          <circle cx={x} cy="60" r="3" fill="#ffe14a" className="blink" />
        </g>
      ))}
    </svg>
  );
}

/** Grossstadt-Kiosk: gestreifte Markise mit Wellenkante */
export function Awning() {
  const stripes = 16;
  const w = 400 / stripes;
  return (
    <svg className="roof" viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true">
      <rect x="0" y="0" width="400" height="8" fill="#3a3f46" />
      {Array.from({ length: stripes }, (_, i) => (
        <g key={i}>
          <path d={`M${i * w} 8 H${(i + 1) * w} L${(i + 1) * w + 2} 46 H${i * w + 2} Z`} fill={i % 2 ? '#fff6e8' : '#2f7d5b'} />
          <path d={`M${i * w + 2} 46 A ${w / 2} ${w / 2.4} 0 0 0 ${(i + 1) * w + 2} 46 Z`} fill={i % 2 ? '#fff6e8' : '#2f7d5b'} />
        </g>
      ))}
      <rect x="0" y="8" width="400" height="10" fill="rgba(0,0,0,0.12)" />
      <path d="M0 18 H400" stroke="rgba(0,0,0,0.18)" />
    </svg>
  );
}
