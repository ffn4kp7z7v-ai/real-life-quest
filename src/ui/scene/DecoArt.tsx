// Gezeichnete Deko-Teile. Haengend: viewBox 60x100 (Schnur oben), Topf: 60x70, Fenster: 100x160.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { makeSprite, spriteFor } from './pixelSprite';
import { DECO_CITY } from './decoCity';
import { DECO_CYBER } from './decoCyber';
import { DECO_FARM } from './decoFarm';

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
  // Belohnungs-Deko (in jedem Laden, nur mit Auszeichnung)
  pokal: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <rect x="18" y="58" width="24" height="9" rx="1.5" fill="#6b4a2a" />
        <rect x="21" y="60.5" width="18" height="4" rx="1" fill="#e9c46a" />
        <path d="M26 58 L27 48 L33 48 L34 58 Z" fill="#d4a020" />
        <path d="M14 14 C 6 14 6 30 18 32" stroke="#d4a020" strokeWidth="3.5" fill="none" />
        <path d="M46 14 C 54 14 54 30 42 32" stroke="#d4a020" strokeWidth="3.5" fill="none" />
        <path d="M14 8 H46 C 46 30 40 46 30 48 C 20 46 14 30 14 8 Z" fill="#f2c230" />
        <path d="M19 12 C 19 28 23 38 27 42" stroke="#fff3b0" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.8" />
        <path d="M30 18 l 3 6 6.5 1 -4.8 4.5 1.2 6.5 -5.9 -3.1 -5.9 3.1 1.2 -6.5 -4.8 -4.5 6.5 -1 Z" fill="#fff6cc" />
      </g>
    ),
  },
  medaille: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M18 4 L30 50 L42 4" stroke="none" fill="none" />
        <path d="M16 2 L26 50 L34 50 L24 2 Z" fill="#d9443a" />
        <path d="M44 2 L34 50 L26 50 L36 2 Z" fill="#2f6fbf" />
        <circle cx="30" cy="66" r="19" fill="#d4a020" />
        <circle cx="30" cy="66" r="15" fill="#f2c230" />
        <path d="M30 55 l 3.2 6.6 7.2 1 -5.2 5 1.3 7.2 -6.5 -3.4 -6.5 3.4 1.3 -7.2 -5.2 -5 7.2 -1 Z" fill="#fff3b0" />
      </g>
    ),
  },
  urkunde: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 8 L 10 30 M30 8 L 50 30" stroke="#d9c08f" strokeWidth="1.2" />
        <circle cx="30" cy="8" r="2.4" fill="#6b5a45" />
        <rect x="5" y="28" width="50" height="64" rx="2" fill="#c9a24a" />
        <rect x="9" y="32" width="42" height="56" fill="#fffaf0" />
        <text x="30" y="46" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#7a4f2a" fontFamily="Georgia, serif">URKUNDE</text>
        <path d="M15 54 H45 M15 60 H45 M15 66 H38" stroke="#b8a888" strokeWidth="1.4" />
        <circle cx="40" cy="78" r="7" fill="#d9443a" />
        <path d="M36 83 L34 90 L38 88 L40 91 L41 84 Z" fill="#b8322a" />
        <path d="M40 74 l 1.4 2.8 3 .4 -2.2 2.1 .5 3 -2.7 -1.4 -2.7 1.4 .5 -3 -2.2 -2.1 3 -.4 Z" fill="#ffd9a0" />
      </g>
    ),
  },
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
  lichterkette: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 0 V 14" stroke="#d9c08f" strokeWidth="1.8" />
        <path d="M2 16 Q 30 40 58 16" stroke="#3b3b2a" strokeWidth="1.2" fill="none" />
        <path d="M6 30 Q 30 58 54 30" stroke="#3b3b2a" strokeWidth="1.2" fill="none" />
        {[[8, 20], [19, 27], [30, 29], [41, 27], [52, 20], [11, 35], [22, 42], [30, 44], [38, 42], [49, 35]].map(([x, y], i) => (
          <g key={i} className="bulb" style={{ animationDelay: `${-i * 0.37}s` }}>
            <circle cx={x} cy={y + 4} r="5.5" fill={['#ffd86b', '#ff9e7a', '#a8e6ff', '#c9f59a'][i % 4]} opacity="0.35" />
            <ellipse cx={x} cy={y + 4} rx="2.4" ry="3.2" fill={['#ffd86b', '#ff9e7a', '#a8e6ff', '#c9f59a'][i % 4]} />
            <rect x={x - 1.4} y={y - 0.5} width="2.8" height="2" fill="#555" />
          </g>
        ))}
      </g>
    ),
  },
  windspiel: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 0 V 18" stroke="#d9c08f" strokeWidth="1.8" />
        <path d="M10 20 Q 30 14 50 20" stroke="#8a6a3c" strokeWidth="4" strokeLinecap="round" fill="none" />
        {[[13, 52, '#f7e1d0'], [22, 66, '#f2c9b5'], [30, 78, '#fbeee2'], [38, 66, '#f2c9b5'], [47, 52, '#f7e1d0']].map(([x, y, c], i) => (
          <g key={i}>
            <path d={`M${x} 20 V ${Number(y) - 9}`} stroke="#d9c08f" strokeWidth="1" />
            <path d={`M${x} ${Number(y) - 10} l -6 9 q 6 6 12 0 Z`} fill={String(c)} stroke="#c99a7a" strokeWidth="0.8" />
            <path d={`M${x} ${Number(y) - 9} v 9 M${x} ${Number(y) - 9} l -3 8 M${x} ${Number(y) - 9} l 3 8`} stroke="#c99a7a" strokeWidth="0.6" />
          </g>
        ))}
      </g>
    ),
  },
  bild: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 8 L 10 30 M30 8 L 50 30" stroke="#d9c08f" strokeWidth="1.2" />
        <circle cx="30" cy="8" r="2.4" fill="#6b5a45" />
        <rect x="5" y="28" width="50" height="62" rx="2" fill="#7a4f2a" />
        <rect x="10" y="33" width="40" height="52" fill="#ffb36b" />
        <rect x="10" y="33" width="40" height="22" fill="#f88a6b" />
        <circle cx="30" cy="62" r="10" fill="#ffe08a" />
        <rect x="10" y="62" width="40" height="23" fill="#3f7fa8" />
        <path d="M14 68 h 10 M28 72 h 14 M18 77 h 8" stroke="#ffe08a" strokeWidth="1.4" opacity="0.7" />
        <path d="M40 85 C 40 70 44 60 46 52" stroke="#3b2a1a" strokeWidth="1.6" fill="none" />
        <path d="M46 52 q -8 -4 -14 2 M46 52 q 8 -5 12 1 M46 52 q -2 -8 -8 -10 M46 52 q 4 -8 10 -8" stroke="#2c4a2a" strokeWidth="2" fill="none" />
      </g>
    ),
  },
  surfbrett: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 2 C 46 20 46 80 30 98 C 14 80 14 20 30 2 Z" fill="#36b6c9" />
        <path d="M30 2 C 38 20 38 80 30 98 C 22 80 22 20 30 2 Z" fill="#fff6e0" />
        <path d="M30 6 V 94" stroke="#e85d3f" strokeWidth="2" />
        <path d="M22 40 q 8 6 16 0 M22 48 q 8 6 16 0" stroke="#e85d3f" strokeWidth="1.6" fill="none" />
        <Flower5 x={30} y={70} r={9} petal="#ff8fb1" center="#ffd24a" />
      </g>
    ),
  },
  farnampel: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 0 V 18 M30 18 L 16 46 M30 18 L 44 46" stroke="#b08a55" strokeWidth="1.3" />
        {[-70, -40, -12, 14, 42, 72].map((r, i) => (
          <path key={r} d={`M30 46 q ${r * 0.25} -10 ${r * 0.42} ${10 + (i % 2) * 8}`} stroke="#3f8f3a" strokeWidth="3.2" fill="none" strokeLinecap="round" />
        ))}
        {[-24, -14, -4, 6, 16, 26].map((dx) => (
          <path key={dx} d={`M${30 + dx} 50 q ${dx * 0.15} 18 ${dx * 0.4} 34`} stroke="#4fa646" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeDasharray="3 1.6" />
        ))}
        <path d="M14 44 h 32 q -2 16 -16 16 q -14 0 -16 -16 Z" fill="#7a4e2a" />
        <path d="M16 47 q 14 4 28 0" stroke="#5e3a1d" strokeWidth="1.2" fill="none" />
      </g>
    ),
  },
  philodendron: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 0 V 14" stroke="#b08a55" strokeWidth="1.3" />
        <path d="M18 14 h 24 l -3 12 h -18 Z" fill="#d8c3a0" />
        <path d="M22 26 C 14 44 22 60 14 84 M38 26 C 46 46 38 66 46 92 M30 26 C 30 50 26 70 30 98" stroke="#2f6b2a" strokeWidth="1.4" fill="none" />
        {[[16, 40, -30], [20, 60, 20], [13, 80, -20], [44, 42, 30], [40, 64, -20], [46, 86, 30], [29, 52, 0], [28, 76, 10], [30, 96, -10]].map(([x, y, r]) => (
          <path key={`${x}-${y}`} d="M0 0 C -6 -2 -7 -9 0 -12 C 7 -9 6 -2 0 0 Z" fill="#3c9a45" transform={`translate(${x} ${y + 6}) rotate(${r})`} />
        ))}
      </g>
    ),
  },
  tillandsie: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 0 V 34" stroke="#b08a55" strokeWidth="1.3" />
        <circle cx="30" cy="54" r="18" fill="#dff1f2" opacity="0.55" stroke="#9fc7c9" strokeWidth="1.4" />
        <ellipse cx="30" cy="68" rx="12" ry="3" fill="#c7a77a" />
        {[-50, -30, -12, 8, 26, 46].map((r) => (
          <path key={r} d="M0 0 q 2 -10 0 -18" stroke="#9cc5a0" strokeWidth="2.4" fill="none" strokeLinecap="round" transform={`translate(30 66) rotate(${r})`} />
        ))}
        <path d="M22 44 q 4 -4 8 -2" stroke="#fff" strokeWidth="2" fill="none" opacity="0.7" strokeLinecap="round" />
      </g>
    ),
  },
  maske: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 8 L 30 16" stroke="#6b4a2a" strokeWidth="1.5" />
        <path d="M14 20 q 16 -8 32 0 q 4 34 -6 56 q -10 12 -20 0 q -10 -22 -6 -56 Z" fill="#8a5a33" />
        <path d="M18 24 q 12 -6 24 0" stroke="#e8c06a" strokeWidth="2.4" fill="none" />
        <ellipse cx="23" cy="40" rx="5" ry="3" fill="#2a1a10" /><ellipse cx="37" cy="40" rx="5" ry="3" fill="#2a1a10" />
        <path d="M30 42 v 14" stroke="#5a3a1f" strokeWidth="2.4" />
        <path d="M23 64 h 14" stroke="#2a1a10" strokeWidth="3" strokeLinecap="round" />
        <path d="M18 50 l 4 4 M42 50 l -4 4" stroke="#d65a3a" strokeWidth="2" />
        <path d="M14 20 l -4 -6 M46 20 l 4 -6 M30 12 v -6" stroke="#d65a3a" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    ),
  },
  ukulele: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 2 v 6" stroke="#6b4a2a" strokeWidth="1.5" />
        <rect x="25" y="8" width="10" height="12" rx="2" fill="#5a3a1f" />
        <rect x="27" y="20" width="6" height="34" fill="#7a4e2a" />
        <path d="M30 50 c -14 0 -16 12 -10 18 c -8 6 -6 26 10 26 c 16 0 18 -20 10 -26 c 6 -6 4 -18 -10 -18 Z" fill="#d49a52" />
        <circle cx="30" cy="70" r="5" fill="#3a2414" />
        <rect x="23" y="84" width="14" height="3" rx="1" fill="#5a3a1f" />
        <path d="M28 20 V 84 M30 20 V 84 M32 20 V 84" stroke="#f3e6c8" strokeWidth="0.5" />
        <Flower5 x={40} y={88} r={7} petal="#ff8fb1" center="#ffd24a" />
      </g>
    ),
  },
  bromelie: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        {[-60, -35, -12, 12, 35, 60].map((r) => (
          <path key={r} d="M0 0 C -4 -10 -2 -22 0 -26 C 2 -22 4 -10 0 0 Z" fill="#3c8a3f" transform={`translate(30 46) rotate(${r})`} />
        ))}
        <path d="M30 44 C 22 30 26 16 30 12 C 34 16 38 30 30 44 Z" fill="#e5384a" />
        <path d="M30 40 C 26 30 28 22 30 18" stroke="#ffb3a0" strokeWidth="1.4" fill="none" />
        <Pot c="#c98b4a" rim="#dba062" />
      </g>
    ),
  },
  gluecksbambus: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        {[[24, 14], [30, 8], [36, 18]].map(([x, top]) => (
          <g key={x}>
            <rect x={x - 2} y={top} width="4" height={60 - top} rx="1.5" fill="#7cb342" />
            {[top + 12, top + 26].filter((y) => y < 56).map((y) => <rect key={y} x={x - 2.4} y={y} width="4.8" height="1.6" fill="#558b2f" />)}
            <Leaf x={x} y={top + 2} rot={-60} s={0.55} c="#4caf50" />
            <Leaf x={x} y={top + 2} rot={-120} s={0.5} c="#4caf50" />
          </g>
        ))}
        <rect x="17" y="40" width="26" height="28" rx="4" fill="#bfe8ef" opacity="0.6" stroke="#8cc4cc" strokeWidth="1.2" />
        <rect x="18" y="52" width="24" height="15" rx="3" fill="#7fc6d6" opacity="0.6" />
        <circle cx="24" cy="62" r="2.4" fill="#e8dcc0" /><circle cx="31" cy="64" r="2.6" fill="#cfc3a8" /><circle cx="37" cy="62" r="2.2" fill="#e8dcc0" />
      </g>
    ),
  },
  sukkulenten: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        {[[18, 50, '#7fb59a'], [30, 46, '#9cc7a4'], [42, 50, '#b7a5c9']].map(([x, y, c]) => (
          <g key={String(x)} transform={`translate(${x} ${y})`}>
            {[0, 60, 120, 180, 240, 300].map((r) => (
              <ellipse key={r} cx="0" cy="-5" rx="3.2" ry="6" fill={String(c)} transform={`rotate(${r})`} />
            ))}
            <circle r="2.6" fill="#d8ead2" />
          </g>
        ))}
        <path d="M8 54 h 44 q -2 14 -22 14 q -20 0 -22 -14 Z" fill="#b5653d" />
        <path d="M8 54 h 44" stroke="#c97a4f" strokeWidth="3" strokeLinecap="round" />
      </g>
    ),
  },
  kokosnuss: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <path d="M34 34 L 46 8" stroke="#ff7a8a" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M46 8 l 4 -2" stroke="#ff7a8a" strokeWidth="2.6" strokeLinecap="round" />
        <ellipse cx="30" cy="50" rx="18" ry="17" fill="#6b4226" />
        <ellipse cx="30" cy="36" rx="14" ry="4" fill="#f6efe0" />
        <path d="M16 46 q 3 -3 6 0 M36 58 q 3 -3 6 0 M20 60 q 3 -3 6 0" stroke="#4e2e18" strokeWidth="1.2" fill="none" />
        <path d="M22 34 q -8 -10 0 -16 q 4 8 4 16 Z" fill="#4caf50" />
        <Flower5 x={40} y={34} r={8} petal="#ffd166" center="#e85d3f" />
      </g>
    ),
  },
  tiki: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <rect x="18" y="8" width="24" height="58" rx="5" fill="#8a5a33" />
        <path d="M18 8 h 24 v 6 h -24 Z" fill="#3c8a3f" />
        <path d="M16 6 l 4 6 l 4 -6 l 4 6 l 4 -6 l 4 6 l 4 -6 l 4 6" stroke="#3c8a3f" strokeWidth="2.4" fill="none" />
        <rect x="21" y="20" width="7" height="5" rx="1" fill="#f3e6c8" /><rect x="32" y="20" width="7" height="5" rx="1" fill="#f3e6c8" />
        <rect x="23" y="21" width="3" height="3" fill="#2a1a10" /><rect x="34" y="21" width="3" height="3" fill="#2a1a10" />
        <path d="M30 26 v 10" stroke="#5a3a1f" strokeWidth="3" />
        <rect x="22" y="40" width="16" height="7" rx="2" fill="#2a1a10" />
        <path d="M24 41 v 5 M28 41 v 5 M32 41 v 5 M36 41 v 5" stroke="#f3e6c8" strokeWidth="1.2" />
        <path d="M18 54 h 24 M18 60 h 24" stroke="#5a3a1f" strokeWidth="1.6" />
      </g>
    ),
  },
  bananenstaude: {
    view: '0 0 100 160',
    draw: () => (
      <g>
        <path d="M50 132 C 48 100 52 70 50 50" stroke="#6f8f3a" strokeWidth="7" fill="none" />
        {[[-1, 40, -50], [1, 46, -10], [-1, 70, 30], [1, 74, -40], [-1, 98, 10]].map(([side, y, r], i) => (
          <g key={i} transform={`translate(50 ${y}) scale(${side} 1) rotate(${r})`}>
            <path d="M0 0 C 14 -18 40 -20 52 -8 C 40 2 16 6 0 0 Z" fill={i % 2 ? '#4f9a3a' : '#5fae44'} />
            <path d="M2 -1 C 18 -10 36 -12 50 -8" stroke="#3e7a2c" strokeWidth="1.2" fill="none" />
            <path d="M18 -6 l 3 6 M30 -9 l 3 7 M42 -9 l 2 6" stroke="#eaf5d8" strokeWidth="0.8" opacity="0.6" />
          </g>
        ))}
        <path d="M50 52 q 10 4 12 16" stroke="#6f8f3a" strokeWidth="3" fill="none" />
        {[0, 1, 2].map((i) => <path key={i} d={`M${60 + i * 3} ${66 + i * 5} q 6 2 8 -4`} stroke="#f2cf3a" strokeWidth="4" fill="none" strokeLinecap="round" />)}
        <path d="M28 128 h 44 l -5 30 h -34 Z" fill="#b5653d" />
        <rect x="25" y="124" width="50" height="8" rx="2" fill="#c97a4f" />
      </g>
    ),
  },
  strelitzie: {
    view: '0 0 100 160',
    draw: () => (
      <g>
        {[[-1, -14], [1, -8], [-1, 12], [1, 18]].map(([side, r], i) => (
          <g key={i} transform={`translate(50 126) scale(${side} 1) rotate(${r})`}>
            <path d={`M0 0 L 4 ${-70 + i * 10}`} stroke="#4f7f3a" strokeWidth="2.6" />
            <ellipse cx="6" cy={-82 + i * 10} rx="9" ry="22" fill="#3f8a4a" transform={`rotate(12 6 ${-82 + i * 10})`} />
            <path d={`M4 ${-64 + i * 10} L 8 ${-100 + i * 10}`} stroke="#2f6b35" strokeWidth="1" />
          </g>
        ))}
        {[[38, 40, -1], [62, 52, 1]].map(([x, y, side], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${side} 1)`}>
            <path d="M0 86 L 0 0" stroke="#5f8f3a" strokeWidth="2.4" />
            <path d="M0 0 l 22 -2 l -20 8 Z" fill="#3f6fa0" />
            <path d="M2 0 l 6 -16 l 4 12 Z" fill="#ff8a1a" />
            <path d="M6 0 l 10 -14 l 2 12 Z" fill="#ffb02e" />
            <path d="M10 -1 l 12 -10 l -2 10 Z" fill="#ff8a1a" />
          </g>
        ))}
        <path d="M28 128 h 44 l -5 30 h -34 Z" fill="#e8e0d0" />
        <rect x="25" y="124" width="50" height="8" rx="2" fill="#f4eee2" />
        <path d="M30 140 h 40" stroke="#3f8a4a" strokeWidth="2" />
      </g>
    ),
  },
  laterne: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <circle cx="30" cy="44" r="22" fill="#ffd27a" opacity="0.25" className="glow" />
        <path d="M24 12 q 6 -10 12 0" stroke="#3b2a1a" strokeWidth="2" fill="none" />
        <path d="M20 16 h 20 l -3 6 h -14 Z" fill="#4a3826" />
        <rect x="21" y="22" width="18" height="34" rx="2" fill="#ffe7a8" stroke="#4a3826" strokeWidth="2.4" />
        <path d="M30 22 V 56" stroke="#4a3826" strokeWidth="1.4" />
        <ellipse cx="30" cy="44" rx="3" ry="6" fill="#ff9d2e" />
        <ellipse cx="30" cy="45" rx="1.4" ry="3" fill="#fff3c2" />
        <rect x="18" y="56" width="24" height="6" rx="2" fill="#4a3826" />
      </g>
    ),
  },
};

export function DecoArt({ id, className }: { id: string; className?: string }) {
  const a = ART[id] ?? DECO_CYBER[id] ?? DECO_CITY[id] ?? DECO_FARM[id];
  // Neon-Deko wird wie die Neon-Kunden zu einem echten Pixel-Sprite (kein SVG-Filter: iPhone zeigt den nicht)
  const pixel = !!DECO_CYBER[id];
  const key = `deco:${id}`;
  const [sprite, setSprite] = useState(() => (pixel ? spriteFor(key) : undefined));
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (!pixel || !a) return setSprite(undefined);
    const ready = spriteFor(key);
    if (ready) return setSprite(ready);
    const el = ref.current;
    if (!el) return;
    const [, , vw, vh] = a.view.split(' ').map(Number);
    const clone = el.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', String(vw));
    clone.setAttribute('height', String(vh));
    clone.removeAttribute('class');
    let alive = true;
    // gleiche Pixeldichte wie die Kunden (72 Pixel auf 100 Einheiten)
    makeSprite(key, new XMLSerializer().serializeToString(clone), Math.round(vw * 0.72), Math.round(vh * 0.72))
      .then((url) => alive && setSprite(url))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [pixel, key, a]);
  if (!a) return null;
  const [, , vw, vh] = a.view.split(' ').map(Number);
  return (
    // Haengendes und Bilder haengen oben, alles Stehende steht unten auf seinem Platz
    <svg
      ref={ref}
      className={sprite ? `${className ?? ''} px-sprite` : className}
      viewBox={a.view}
      preserveAspectRatio={a.view.endsWith(' 100') ? 'xMidYMin meet' : 'xMidYMax meet'}
      aria-hidden="true"
    >
      {sprite ? (
        <image href={sprite} x="0" y="0" width={vw} height={vh} preserveAspectRatio="none" style={{ imageRendering: 'pixelated' }} />
      ) : (
        a.draw()
      )}
    </svg>
  );
}
