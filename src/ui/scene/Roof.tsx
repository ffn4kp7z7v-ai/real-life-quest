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

// ---------- Dschungel-Lodge: Palmendach ueber Stroh ----------
const FROND = ['#2f5a2a', '#3c6e33', '#4b7f3a', '#2a4f26', '#557f3f'];

function fronds() {
  const r = rng(7);
  const out: { d: string; c: string; rib: string }[] = [];
  // zwei Lagen Palmwedel, die vom First nach unten haengen
  for (const layer of [0, 1]) {
    const n = layer ? 9 : 11;
    for (let i = 0; i < n; i++) {
      const x0 = (i + (layer ? 0.5 : 0) + (r() - 0.5) * 0.4) * (420 / n) - 10;
      const len = 62 + r() * 26 - layer * 6;
      const bend = (r() - 0.5) * 50;
      const x1 = x0 + bend;
      const y1 = 4 + len;
      const cx = x0 + bend * 0.2;
      const cy = 4 + len * 0.5;
      let d = '';
      // Fiederblaetter links und rechts entlang der Mittelrippe
      const steps = 11;
      for (let k = 1; k <= steps; k++) {
        const t = k / (steps + 1);
        const px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
        const py = (1 - t) * (1 - t) * 4 + 2 * (1 - t) * t * cy + t * t * y1;
        const L = 26 * (1 - t * 0.7) + r() * 5;
        for (const s of [-1, 1]) {
          const ex = px + s * L * 0.75;
          const ey = py + L * 0.62;
          d += `M${px.toFixed(1)} ${py.toFixed(1)} Q${(px + s * L * 0.45).toFixed(1)} ${(py + 2).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)} Q${(px + s * L * 0.3).toFixed(1)} ${(py + L * 0.3).toFixed(1)} ${px.toFixed(1)} ${(py + 2.5).toFixed(1)}Z `;
        }
      }
      out.push({ d, c: FROND[Math.floor(r() * FROND.length)], rib: `M${x0} 4 Q${cx} ${cy} ${x1} ${y1}` });
    }
  }
  return out;
}
const FRONDS = fronds();

export function PalmRoof() {
  return (
    <svg className="roof roof-tall" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M10 0 H390 L400 44 Q200 50 0 44 Z" fill="#8c6a3c" />
      {STRANDS.map((s, i) => (
        <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={s.c} strokeWidth={s.w} strokeLinecap="round" />
      ))}
      {FRONDS.map((f, i) => (
        <g key={i}>
          <path d={f.d} fill="#1d3a1b" transform="translate(1.5 2.5)" opacity="0.45" />
          <path d={f.d} fill={f.c} />
          <path d={f.rib} stroke="#c9b27a" strokeWidth="1.3" fill="none" opacity="0.8" />
        </g>
      ))}
      {/* First: gebundenes Palmblatt-Buendel */}
      <rect x="0" y="0" width="400" height="9" rx="4" fill="#5f4a24" />
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={10 + i * 29} y="-1" width="4" height="11" rx="2" fill="#3e2f16" />
      ))}
    </svg>
  );
}

// ---------- Altes Stadtcafe: Firmenschild mit Goldschrift und Markise ----------
export function CafeFront({ name }: { name: string }) {
  const n = 14;
  const w = 400 / n;
  return (
    <svg className="roof roof-tall" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="cafeGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6e3a1" />
          <stop offset=".55" stopColor="#c99a3b" />
          <stop offset="1" stopColor="#8a6420" />
        </linearGradient>
        <linearGradient id="awnShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".05" />
          <stop offset="1" stopColor="#000" stopOpacity=".28" />
        </linearGradient>
      </defs>
      {/* Firmenschild */}
      <rect x="0" y="0" width="400" height="40" fill="#13302a" />
      <rect x="10" y="5" width="380" height="30" fill="none" stroke="url(#cafeGold)" strokeWidth="1.6" />
      <text x="200" y="27" textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontStyle="italic" fontSize="19" letterSpacing="2" fill="url(#cafeGold)">
        {name}
      </text>
      {/* Markise */}
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          <path d={`M${i * w} 40 H${(i + 1) * w} L${(i + 1) * w + 3} 78 H${i * w + 3} Z`} fill={i % 2 ? '#efe6d4' : '#2f5d4c'} />
          <path d={`M${i * w + 3} 78 A ${w / 2} ${w / 2.6} 0 0 0 ${(i + 1) * w + 3} 78 Z`} fill={i % 2 ? '#efe6d4' : '#2f5d4c'} />
        </g>
      ))}
      <rect x="0" y="40" width="400" height="38" fill="url(#awnShade)" />
      <rect x="0" y="40" width="400" height="4" fill="#000" opacity="0.25" />
    </svg>
  );
}

// ---------- Hofladen: rotes Scheunendach mit Holzschild und Wimpelkette ----------
export function BarnFront({ name }: { name: string }) {
  const n = 16;
  const w = 400 / n;
  return (
    <svg className="roof roof-tall" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
      {/* Dachschindeln */}
      <rect x="0" y="0" width="400" height="44" fill="#9a2e24" />
      {[0, 1, 2].map((row) =>
        Array.from({ length: n + 1 }, (_, i) => (
          <path
            key={`${row}-${i}`}
            d={`M${i * w - (row % 2 ? w / 2 : 0)} ${row * 14} h ${w - 2} v 12 q ${-(w - 2) / 2} 4 ${-(w - 2)} 0 Z`}
            fill={(i + row) % 3 ? '#b8382c' : '#a83228'}
          />
        )),
      )}
      <rect x="0" y="40" width="400" height="6" fill="#f6efe2" />
      {/* Holzschild mit Namen */}
      <rect x="120" y="4" width="160" height="32" rx="3" fill="#8a5a2e" />
      <path d="M120 14 H280 M120 25 H280" stroke="#6a4220" strokeWidth="1.2" />
      <rect x="120" y="4" width="160" height="32" rx="3" fill="none" stroke="#5a3a1a" strokeWidth="2" />
      <circle cx="127" cy="11" r="1.6" fill="#3a2410" />
      <circle cx="273" cy="11" r="1.6" fill="#3a2410" />
      <text x="200" y="28" textAnchor="middle" fontFamily="Caveat, 'Bradley Hand', 'Noteworthy', cursive" fontWeight="700" fontSize="25" fill="#fff4d6">
        {name}
      </text>
      {/* Wimpelkette */}
      <path d="M0 47 Q 100 64 200 47 Q 300 64 400 47" stroke="#5a3a1a" strokeWidth="1" fill="none" />
      {Array.from({ length: 20 }, (_, k) => 10 + k * 20).map((x, i) => {
        const y = 47 + Math.sin(((x % 200) / 200) * Math.PI) * 8;
        return <path key={x} d={`M${x - 7} ${y} L ${x + 7} ${y} L ${x} ${y + 14} Z`} fill={['#e8b23a', '#4f9a5a', '#f6efe2', '#4f78b0', '#c8463a'][i % 5]} />;
      })}
    </svg>
  );
}
