// Gezeichnete Deko-Teile. Haengend: viewBox 60x100 (Schnur oben), Topf: 60x70, Fenster: 100x160.
import type { ReactNode } from 'react';

function Flower5({ x, y, r, petal, center, rot = 0 }: { x: number; y: number; r: number; petal: string; center: string; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy={-r * 0.55} rx={r * 0.42} ry={r * 0.6} fill={petal} transform={`rotate(${a})`} />
      ))}
      <circle r={r * 0.22} fill={center} />
    </g>
  );
}

function Leaf({ x, y, s = 1, rot = 0, c = '#2f8f46' }: { x: number; y: number; s?: number; rot?: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 0 C 6 -6 16 -6 22 0 C 16 6 6 6 0 0 Z" fill={c} />
      <path d="M2 0 H 20" stroke="rgba(255,255,255,0.35)" strokeWidth="0.8" />
    </g>
  );
}

function Pot({ c = '#c2643b', rim = '#d9784d' }: { c?: string; rim?: string }) {
  return (
    <g>
      <path d="M16 46 L44 46 L40 68 L20 68 Z" fill={c} />
      <rect x="13" y="42" width="34" height="7" rx="2" fill={rim} />
      <path d="M22 52 L21 64" stroke="rgba(255,255,255,0.25)" strokeWidth="2" />
    </g>
  );
}

const ART: Record<string, { view: string; draw: () => ReactNode }> = {
  hibiskus: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 0 V 52" stroke="#d9c08f" strokeWidth="1.8" />
        <Leaf x={30} y={60} rot={150} s={1} />
        <Leaf x={30} y={60} rot={30} s={0.9} />
        <Flower5 x={30} y={62} r={20} petal="#e2384a" center="#ffd24a" rot={10} />
        <path d="M30 62 l 6 -10" stroke="#ffd24a" strokeWidth="1.6" />
        <circle cx="36" cy="51" r="1.8" fill="#ffb02e" />
      </g>
    ),
  },
  frangipani: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 0 V 40" stroke="#d9c08f" strokeWidth="1.8" />
        <Leaf x={30} y={56} rot={120} s={1.1} c="#3a8a4a" />
        <Leaf x={30} y={56} rot={60} s={1.1} c="#3a8a4a" />
        <Flower5 x={20} y={50} r={13} petal="#fff7e6" center="#f7c948" rot={-8} />
        <Flower5 x={40} y={52} r={13} petal="#fff7e6" center="#f7c948" rot={20} />
        <Flower5 x={30} y={66} r={14} petal="#ffe9f0" center="#f7c948" />
      </g>
    ),
  },
  orchidee: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 0 C 30 30 34 60 26 96" stroke="#6b8a3a" strokeWidth="1.8" fill="none" />
        {[[30, 34], [33, 52], [31, 70], [27, 88]].map(([x, y], i) => (
          <g key={i}>
            <Flower5 x={x} y={y} r={11 - i} petal={i % 2 ? '#d977c8' : '#c25bb4'} center="#fff2a8" rot={i * 20} />
            <ellipse cx={x} cy={y + 3} rx="2.4" ry="3" fill="#8e2f7f" />
          </g>
        ))}
        <Leaf x={30} y={20} rot={160} s={0.9} c="#5f8f3a" />
      </g>
    ),
  },
  topfblume: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <path d="M30 44 V 22 M30 36 L 20 18 M30 34 L 41 20" stroke="#3a8a4a" strokeWidth="1.6" />
        <Leaf x={30} y={40} rot={200} s={0.8} />
        <Leaf x={30} y={40} rot={-20} s={0.8} />
        <Flower5 x={30} y={18} r={9} petal="#f06aa0" center="#ffd24a" />
        <Flower5 x={19} y={17} r={7} petal="#f58ab4" center="#ffd24a" rot={30} />
        <Flower5 x={42} y={19} r={7} petal="#f58ab4" center="#ffd24a" rot={10} />
        <Pot />
      </g>
    ),
  },
  kaktus: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <rect x="24" y="12" width="12" height="34" rx="6" fill="#4f9a5a" />
        <path d="M24 30 h -6 a3 3 0 0 1 -3 -3 v -8" stroke="#4f9a5a" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M36 26 h 6 a3 3 0 0 0 3 -3 v -6" stroke="#4f9a5a" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M30 16 v 28" stroke="#3d7d47" strokeWidth="1" />
        <Flower5 x={30} y={11} r={5} petal="#ff7a59" center="#ffd24a" />
        <Pot c="#b5764a" rim="#c98a5c" />
      </g>
    ),
  },
  monstera: {
    view: '0 0 100 160',
    draw: () => (
      <g>
        {[[-60, 1.2, 60], [-20, 1.3, 50], [20, 1.25, 52], [55, 1.15, 62], [-95, 1.0, 74], [95, 1.0, 76]].map(([a, s, y], i) => (
          <g key={i} transform={`translate(50 112) rotate(${a}) scale(${s})`}>
            <path d={`M0 0 V ${-y + 10}`} stroke="#2f7a3e" strokeWidth="2.4" />
            <path d={`M0 ${-y + 10} c -22 -6 -26 -34 0 -38 c 26 4 22 32 0 38 Z`} fill={i % 2 ? '#2f8f46' : '#3aa155'} />
            <path d={`M0 ${-y + 10} V ${-y - 26}`} stroke="#1f6b35" strokeWidth="1.2" />
            {[-y - 4, -y - 14].map((yy) => (
              <g key={yy}>
                <ellipse cx="-9" cy={yy} rx="4" ry="1.6" fill="#1d5c2e" />
                <ellipse cx="9" cy={yy} rx="4" ry="1.6" fill="#1d5c2e" />
              </g>
            ))}
          </g>
        ))}
        {/* geflochtener Korb */}
        <path d="M24 110 L76 110 L70 156 L30 156 Z" fill="#c99a5b" />
        <path d="M25 118 H75 M26 126 H74 M27 134 H73 M28 142 H72 M29 150 H71" stroke="#a87b40" strokeWidth="2" />
        <path d="M34 110 L36 156 M46 110 L46 156 M56 110 L55 156 M66 110 L64 156" stroke="#b58848" strokeWidth="1.4" />
        <rect x="20" y="106" width="60" height="7" rx="3" fill="#b5864a" />
      </g>
    ),
  },
  palme: {
    view: '0 0 100 160',
    draw: () => (
      <g>
        <path d="M50 112 C 48 90 52 70 50 50" stroke="#8a6a3c" strokeWidth="5" fill="none" />
        {[-150, -120, -90, -60, -30, 0, 30].map((a, i) => (
          <g key={a} transform={`translate(50 52) rotate(${a})`}>
            <path d="M0 0 Q 22 -10 46 4" stroke="#2f8f46" strokeWidth="2" fill="none" />
            {Array.from({ length: 8 }, (_, k) => (
              <path key={k} d={`M${6 + k * 5} ${-3 + k * 0.4} l ${3} ${k % 2 ? 9 : -9}`} stroke={i % 2 ? '#3aa155' : '#2f8f46'} strokeWidth="3" strokeLinecap="round" />
            ))}
          </g>
        ))}
        <path d="M26 110 L74 110 L68 156 L32 156 Z" fill="#d07a4a" />
        <rect x="22" y="104" width="56" height="9" rx="3" fill="#e08a58" />
        <path d="M34 120 L36 150" stroke="rgba(255,255,255,0.25)" strokeWidth="3" />
      </g>
    ),
  },
};

export function DecoArt({ id, className }: { id: string; className?: string }) {
  const a = ART[id];
  if (!a) return null;
  return (
    <svg className={className} viewBox={a.view} aria-hidden="true">
      {a.draw()}
    </svg>
  );
}
