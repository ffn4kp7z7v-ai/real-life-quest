// Deko fuer den Hofladen (Bauernhof). Haengend/Wand: viewBox 60x100, Stehend: 60x70, Fenster: 100x160.
import type { ReactNode } from 'react';

function Leaf({ x, y, rot, s = 1, c = '#4f8a3a' }: { x: number; y: number; rot: number; s?: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 0 C 4 -5 12 -5 16 0 C 12 5 4 5 0 0 Z" fill={c} />
    </g>
  );
}

/** Tontopf fuer kleine Pflanzen (60x70) */
function ClayPot({ c = '#c2643b', rim = '#d9784d' }: { c?: string; rim?: string }) {
  return (
    <g>
      <path d="M17 48 L43 48 L40 68 L20 68 Z" fill={c} />
      <rect x="14" y="44" width="32" height="7" rx="2" fill={rim} />
    </g>
  );
}

function Sunflower({ x, y, r = 7 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      {Array.from({ length: 12 }, (_, k) => (
        <ellipse key={k} cx={x} cy={y - r} rx={r * 0.34} ry={r * 0.8} fill={k % 2 ? '#f2c230' : '#e8a820'} transform={`rotate(${k * 30} ${x} ${y})`} />
      ))}
      <circle cx={x} cy={y} r={r * 0.62} fill="#6a3e1a" />
      <circle cx={x - r * 0.2} cy={y - r * 0.2} r={r * 0.2} fill="#8a5a2a" />
    </g>
  );
}

/** Nagel und Schnur fuer Wandbilder */
function Nail() {
  return (
    <g>
      <path d="M30 8 L 12 28 M30 8 L 48 28" stroke="#8a7a5a" strokeWidth="1" />
      <circle cx="30" cy="8" r="2" fill="#5a4a32" />
    </g>
  );
}

export const DECO_FARM: Record<string, { view: string; draw: () => ReactNode }> = {
  // ---------- zum Aufhaengen ----------
  kraeuterbund: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 0 V 22" stroke="#a89060" strokeWidth="1.4" />
        {[-14, -8, -2, 4, 10, 16].map((dx, i) => (
          <g key={dx}>
            <path d={`M30 26 L ${30 + dx} ${70 + (i % 2) * 6}`} stroke="#6a7a3a" strokeWidth="1.2" />
            {[0.35, 0.55, 0.75, 0.95].map((f) => (
              <ellipse key={f} cx={30 + dx * f} cy={26 + (44 + (i % 2) * 6) * f} rx="3" ry="1.6" fill={i % 3 ? '#7a9a4a' : '#9aa85a'} transform={`rotate(${dx * 4} ${30 + dx * f} ${26 + (44 + (i % 2) * 6) * f})`} />
            ))}
            {i % 2 === 0 && <circle cx={30 + dx} cy={70} r="2.4" fill="#9a7ac8" />}
          </g>
        ))}
        <rect x="25" y="22" width="10" height="7" rx="2" fill="#c8463a" />
      </g>
    ),
  },
  knoblauch: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 0 V 16" stroke="#a89060" strokeWidth="1.4" />
        <path d="M30 14 C 26 40 34 60 30 92" stroke="#c9b27a" strokeWidth="4" fill="none" />
        {[22, 34, 46, 58, 70, 82].map((y, i) => (
          <g key={y}>
            <path d={`M${i % 2 ? 36 : 24} ${y + 8} q -4 -6 0 -12 q 4 -6 6 -12 q 2 6 6 12 q 4 6 0 12 Z`} fill="#f4efe4" transform={`translate(${i % 2 ? -6 : 0} 0)`} />
            <path d={`M${i % 2 ? 30 : 30} ${y - 2} v -4`} stroke="#c9b27a" strokeWidth="1" />
            <path d={`M${i % 2 ? 27 : 27} ${y + 2} q 3 4 6 0`} stroke="#d8c8d8" strokeWidth="0.8" fill="none" />
          </g>
        ))}
      </g>
    ),
  },
  stalllaterne: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 0 V 30" stroke="#3a3a3a" strokeWidth="1.4" />
        <circle cx="30" cy="62" r="22" fill="#ffd970" opacity="0.22" />
        <path d="M20 40 Q 30 24 40 40" stroke="#3a3a3a" strokeWidth="2" fill="none" />
        <rect x="21" y="38" width="18" height="5" rx="1.5" fill="#c8463a" />
        <path d="M22 43 Q 18 58 22 74 H 38 Q 42 58 38 43 Z" fill="#ffe9a8" opacity="0.85" />
        <path d="M22 43 Q 18 58 22 74 M38 43 Q 42 58 38 74 M30 43 V 74" stroke="#3a3a3a" strokeWidth="1.4" fill="none" />
        <ellipse cx="30" cy="62" rx="3" ry="5" fill="#ffb84a" />
        <rect x="19" y="73" width="22" height="6" rx="1.5" fill="#c8463a" />
      </g>
    ),
  },
  blumenkorb: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 0 V 18 M30 18 L 12 50 M30 18 L 48 50" stroke="#8a6a3a" strokeWidth="1.2" />
        {[[14, 54, 100], [46, 54, 80], [10, 62, 110], [50, 62, 70], [20, 70, 95], [40, 70, 85]].map(([x, y, a], i) => (
          <g key={i}>
            <path d={`M${x} ${y} q ${i % 2 ? 4 : -4} 14 ${i % 2 ? 2 : -2} 26`} stroke="#4f8a3a" strokeWidth="1.2" fill="none" />
            <Leaf x={Number(x)} y={Number(y) + 12} rot={Number(a)} s={0.7} />
            <circle cx={Number(x) + (i % 2 ? 2 : -2)} cy={Number(y) + 24} r="2.4" fill={['#e8455a', '#f2f2f2', '#9a6ad0'][i % 3]} />
          </g>
        ))}
        {/* geflochtener Weidenkorb */}
        <path d="M10 50 H 50 L 45 70 H 15 Z" fill="#c89a5a" />
        {[54, 59, 64].map((y) => <path key={y} d={`M12 ${y} H 48`} stroke="#9a6a32" strokeWidth="1.2" />)}
        {[18, 26, 34, 42].map((x) => <path key={x} d={`M${x} 50 V 70`} stroke="#9a6a32" strokeWidth="1" />)}
        {[[18, 44], [26, 40], [34, 41], [42, 45], [30, 46]].map(([x, y], i) => (
          <g key={i}>
            {[0, 72, 144, 216, 288].map((a) => (
              <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 2.6} cy={y + Math.sin((a * Math.PI) / 180) * 2.6} r="2" fill={i % 2 ? '#e8455a' : '#f26fa0'} />
            ))}
            <circle cx={x} cy={y} r="1.4" fill="#f5c542" />
          </g>
        ))}
      </g>
    ),
  },
  maiskolben: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 0 V 20" stroke="#a89060" strokeWidth="1.4" />
        {[-10, 0, 10].map((dx, i) => (
          <g key={dx} transform={`rotate(${dx} 30 22)`}>
            <path d="M24 26 Q 30 18 36 26 L 38 34 Q 30 30 22 34 Z" fill="#d8c08a" />
            <ellipse cx="30" cy={56 + i * 3} rx="7" ry="22" fill={['#e8a820', '#c8463a', '#f2c230'][i]} />
            {Array.from({ length: 8 }, (_, k) => (
              <path key={k} d={`M23.5 ${40 + i * 3 + k * 4.4} H 36.5`} stroke="rgba(0,0,0,0.15)" strokeWidth="0.8" />
            ))}
            <path d="M22 34 Q 16 56 24 76 Q 22 54 28 36 Z M38 34 Q 44 56 36 76 Q 38 54 32 36 Z" fill="#e8d8a8" />
          </g>
        ))}
      </g>
    ),
  },
  hopfen: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 0 C 22 20 40 34 28 52 C 18 68 38 80 30 98" stroke="#5a7a3a" strokeWidth="1.6" fill="none" />
        {[[26, 14], [36, 28], [24, 44], [34, 60], [26, 76], [34, 90]].map(([x, y], i) => (
          <g key={i}>
            <Leaf x={x} y={y} rot={i % 2 ? 20 : 160} s={0.8} c="#5f9e45" />
            <g transform={`translate(${i % 2 ? x - 6 : x + 6} ${y + 6})`}>
              <ellipse cx="0" cy="0" rx="4" ry="6" fill="#b8d878" />
              <path d="M-4 -2 q 4 2 8 0 M-3.6 2 q 3.6 2 7.2 0" stroke="#8aa84a" strokeWidth="0.8" fill="none" />
            </g>
          </g>
        ))}
      </g>
    ),
  },
  // ---------- fuer die Wand ----------
  hufeisen: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <circle cx="30" cy="20" r="2" fill="#5a4a32" />
        <path d="M16 30 Q 14 70 30 70 Q 46 70 44 30" stroke="#8a8f96" strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M16 30 Q 14 70 30 70 Q 46 70 44 30" stroke="#b8bec6" strokeWidth="3" fill="none" strokeLinecap="round" />
        {[[17, 40], [16, 52], [43, 40], [44, 52], [24, 64], [36, 64]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.2" fill="#4a4f56" />)}
        <path d="M24 20 q 6 -6 12 0" stroke="#c8463a" strokeWidth="2.4" fill="none" />
      </g>
    ),
  },
  heugabel: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M14 92 L 44 14" stroke="#a8703e" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M46 92 L 16 14" stroke="#9a6432" strokeWidth="3.4" strokeLinecap="round" />
        <g transform="rotate(21 44 14)">
          <path d="M36 14 H 52 M38 14 V 0 M44 14 V -2 M50 14 V 0" stroke="#8a8f96" strokeWidth="2" strokeLinecap="round" />
        </g>
        <g transform="rotate(-21 16 14)">
          <rect x="6" y="10" width="20" height="4" rx="1" fill="#7a4a22" />
          {[8, 12, 16, 20, 24].map((x) => <path key={x} d={`M${x} 10 v -6`} stroke="#7a4a22" strokeWidth="1.4" />)}
        </g>
        <path d="M24 54 q 6 4 12 0" stroke="#c8463a" strokeWidth="3" fill="none" />
      </g>
    ),
  },
  kuhbild: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <Nail />
        <rect x="4" y="26" width="52" height="56" rx="2" fill="#8a5a2e" />
        <rect x="8" y="30" width="44" height="48" fill="#a9d6f2" />
        <path d="M8 62 Q 30 52 52 60 V 78 H 8 Z" fill="#74aa55" />
        <circle cx="44" cy="38" r="4" fill="#fff4c4" />
        <ellipse cx="28" cy="62" rx="10" ry="6" fill="#f6f2ea" />
        <path d="M22 60 q 3 -3 6 0 q -2 4 -6 0 Z M30 64 q 4 -2 5 2 q -3 3 -5 -2 Z" fill="#3a3030" />
        <path d="M21 66 v 6 M25 67 v 6 M31 67 v 6 M35 66 v 6" stroke="#3a3030" strokeWidth="1.4" />
        <ellipse cx="18" cy="58" rx="4" ry="3.4" fill="#f6f2ea" />
        <ellipse cx="16" cy="60" rx="2.4" ry="1.6" fill="#f2b7b0" />
        <circle cx="18" cy="57" r="0.8" fill="#2a1d14" />
      </g>
    ),
  },
  eierschild: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <Nail />
        <rect x="4" y="26" width="52" height="44" rx="3" fill="#f6efe2" stroke="#8a5a2e" strokeWidth="2" />
        <text x="30" y="42" textAnchor="middle" fontSize="9" fontWeight="700" fill="#c8463a" fontFamily="Caveat, cursive">Frische</text>
        <text x="30" y="54" textAnchor="middle" fontSize="11" fontWeight="700" fill="#5a3a1a" fontFamily="Caveat, cursive">Eier</text>
        {[18, 30, 42].map((x, i) => <ellipse key={x} cx={x} cy="62" rx="4" ry="5" fill={i === 1 ? '#f6f0e4' : '#e8c8a0'} stroke="#c9a678" strokeWidth="0.6" />)}
      </g>
    ),
  },
  kreidetafel: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <Nail />
        <rect x="3" y="26" width="54" height="62" rx="2" fill="#a8703e" />
        <rect x="7" y="30" width="46" height="54" fill="#2f3a30" />
        <text x="30" y="41" textAnchor="middle" fontSize="7" fill="#f6efe2" fontFamily="Caveat, cursive" fontWeight="700">Heute frisch</text>
        {['Milch', 'Äpfel', 'Honig', 'Brot'].map((t, i) => (
          <g key={t}>
            <text x="11" y={52 + i * 9} fontSize="6.4" fill="#f6efe2" fontFamily="Caveat, cursive">{t}</text>
            <path d={`M33 ${50 + i * 9} h 14`} stroke="#f6efe2" strokeWidth="0.6" strokeDasharray="1 1.4" />
          </g>
        ))}
        <rect x="40" y="84" width="10" height="3" rx="1" fill="#f6efe2" />
      </g>
    ),
  },
  kuckucksuhr: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M8 34 L 30 16 L 52 34 Z" fill="#6a3e1a" />
        <path d="M14 30 L 30 18 L 46 30" stroke="#4f8a3a" strokeWidth="3" fill="none" />
        <rect x="13" y="32" width="34" height="36" rx="2" fill="#8a5a2e" />
        <circle cx="30" cy="52" r="11" fill="#f6efe2" />
        <path d="M30 52 V 45 M30 52 L 35 55" stroke="#2a1d14" strokeWidth="1.4" strokeLinecap="round" />
        <rect x="25" y="34" width="10" height="7" fill="#3a2410" />
        <circle cx="30" cy="37.5" r="2.4" fill="#e8b23a" />
        <path d="M22 68 V 88 M38 68 V 80" stroke="#8a6420" strokeWidth="1" />
        <path d="M20 88 l 2 -6 l 2 6 Z M36 80 l 2 -6 l 2 6 Z" fill="#c9a24a" />
        <path d="M16 68 q 14 6 28 0" stroke="#4f8a3a" strokeWidth="2" fill="none" />
      </g>
    ),
  },
  // ---------- kleine Pflanzen ----------
  tomate: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <path d="M30 46 V 6" stroke="#b8945a" strokeWidth="1.6" />
        <path d="M30 44 C 26 34 32 24 28 12" stroke="#4f8a3a" strokeWidth="1.8" fill="none" />
        {[[22, 36, 200], [34, 30, -20], [20, 22, 190], [36, 16, -30], [24, 12, 200]].map(([x, y, r], i) => (
          <Leaf key={i} x={x} y={y} rot={r} s={0.8} />
        ))}
        {[[36, 38], [22, 28], [38, 24], [32, 20]].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={i % 2 ? 3.6 : 4.2} fill={i === 3 ? '#f2a23a' : '#e0302a'} />
            <path d={`M${x - 2} ${y - 3.4} l 2 1 l 2 -1`} stroke="#3f7a2a" strokeWidth="1" fill="none" />
          </g>
        ))}
        <ClayPot />
      </g>
    ),
  },
  erdbeere: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        {[[18, 40, -40], [30, 34, -90], [42, 40, -140], [24, 36, -70], [36, 36, -110]].map(([x, y, r], i) => (
          <g key={i}>
            {[0, 120, 240].map((a) => (
              <ellipse key={a} cx={Number(x) + Math.cos(((Number(r) + a) * Math.PI) / 180) * 4} cy={Number(y) + Math.sin(((Number(r) + a) * Math.PI) / 180) * 4} rx="4" ry="3" fill={i % 2 ? '#4f8a3a' : '#5f9e45'} />
            ))}
          </g>
        ))}
        {[[14, 50], [46, 50], [22, 54], [40, 55]].map(([x, y], i) => (
          <g key={i}>
            <path d={`M${x} ${y - 6} q ${x < 30 ? -2 : 2} -4 ${x < 30 ? 4 : -4} -8`} stroke="#4f8a3a" strokeWidth="1" fill="none" />
            <path d={`M${x - 3.4} ${y - 3} Q ${x} ${y - 6} ${x + 3.4} ${y - 3} Q ${x + 3} ${y + 4} ${x} ${y + 5} Q ${x - 3} ${y + 4} ${x - 3.4} ${y - 3} Z`} fill="#e0302a" />
            {[[-1.4, -1], [1.4, -1], [0, 1.6]].map(([dx, dy], k) => <circle key={k} cx={x + dx} cy={y + dy} r="0.5" fill="#f6e08a" />)}
          </g>
        ))}
        <circle cx="30" cy="28" r="2.6" fill="#fff" />
        <circle cx="30" cy="28" r="1" fill="#f5c542" />
        <path d="M14 44 L46 44 L43 68 L17 68 Z" fill="#e8dcc8" />
        <rect x="11" y="41" width="38" height="6" rx="2" fill="#f4ecdc" />
        <path d="M17 54 h 26" stroke="#c8463a" strokeWidth="2" />
      </g>
    ),
  },
  lavendel: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        {Array.from({ length: 11 }, (_, i) => {
          const a = -150 + i * 12;
          const ex = 30 + Math.cos((a * Math.PI) / 180) * 30;
          const ey = 46 + Math.sin((a * Math.PI) / 180) * 34;
          return (
            <g key={i}>
              <path d={`M30 46 L ${ex} ${ey}`} stroke="#7a9a6a" strokeWidth="1" />
              {[0, 1, 2, 3].map((k) => (
                <ellipse key={k} cx={ex + ((30 - ex) * k) / 12} cy={ey + ((46 - ey) * k) / 12} rx="1.8" ry="2.4" fill={k % 2 ? '#8a6ac8' : '#9a7ad8'} />
              ))}
            </g>
          );
        })}
        <ClayPot c="#9a8a7a" rim="#b0a090" />
      </g>
    ),
  },
  radieschen: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        {[14, 24, 34, 44].map((x, i) => (
          <g key={x}>
            <Leaf x={x} y={44} rot={-70 - i * 6} s={1} c="#5f9e45" />
            <Leaf x={x} y={44} rot={-110 + i * 6} s={0.9} c="#4f8a3a" />
            <circle cx={x + 1} cy="48" r="5" fill="#d93b5a" />
            <path d={`M${x + 1} 52 v 4`} stroke="#f2e2e8" strokeWidth="1" />
          </g>
        ))}
        {/* Holzkiste */}
        <rect x="6" y="50" width="48" height="18" fill="#c8945a" />
        <path d="M6 56 H54 M6 62 H54" stroke="#9a6a32" strokeWidth="1" />
        <rect x="6" y="50" width="48" height="18" fill="none" stroke="#7a4a22" strokeWidth="1.4" />
        <rect x="20" y="54" width="20" height="8" fill="#f6efe2" />
        <text x="30" y="60.4" textAnchor="middle" fontSize="5.4" fill="#5a3a1a" fontWeight="700">Radieschen</text>
      </g>
    ),
  },
  giesskanne: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        {[[22, 22], [30, 16], [38, 22], [26, 28], [34, 28]].map(([x, y], i) => (
          <g key={i}>
            <path d={`M${x} ${y + 3} L 30 44`} stroke="#4f8a3a" strokeWidth="1" />
            {[0, 72, 144, 216, 288].map((a) => (
              <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 2.8} cy={y + Math.sin((a * Math.PI) / 180) * 2.8} r="2.2" fill={['#f2f2f2', '#f2c230', '#9a7ad8', '#e8455a', '#f2f2f2'][i]} />
            ))}
            <circle cx={x} cy={y} r="1.5" fill="#f5c542" />
          </g>
        ))}
        <path d="M14 38 H 40 L 38 68 H 16 Z" fill="#7aa0b8" />
        <path d="M40 46 L 54 34 L 56 37 L 40 54 Z" fill="#6a90a8" />
        <ellipse cx="55" cy="35" rx="3" ry="4" fill="#5a8098" transform="rotate(-40 55 35)" />
        <path d="M14 44 Q 4 50 14 60" stroke="#6a90a8" strokeWidth="3" fill="none" />
        <rect x="12" y="36" width="30" height="4" rx="1.5" fill="#8ab0c8" />
      </g>
    ),
  },
  // ---------- fuer den Tisch ----------
  eierkorb: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <path d="M10 44 Q 30 4 50 44" stroke="#a8703e" strokeWidth="3" fill="none" />
        {[[18, 44], [26, 41], [34, 41], [42, 44], [30, 46], [22, 47], [38, 47]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx="5" ry="6.4" fill={i % 3 === 1 ? '#f6f0e4' : '#e8c8a0'} stroke="#c9a678" strokeWidth="0.5" />
        ))}
        <path d="M8 48 H 52 L 47 68 H 13 Z" fill="#c89a5a" />
        {[53, 58, 63].map((y) => <path key={y} d={`M10 ${y} H 50`} stroke="#9a6a32" strokeWidth="1.2" />)}
        {[16, 24, 32, 40, 46].map((x) => <path key={x} d={`M${x} 48 V 68`} stroke="#9a6a32" strokeWidth="0.9" />)}
        <path d="M8 48 q 6 4 12 0 q 6 4 12 0 q 6 4 12 0 q 4 3 8 0" stroke="#c8463a" strokeWidth="2" fill="none" />
      </g>
    ),
  },
  milchkanne: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <path d="M20 26 H 40 L 42 34 Q 48 42 46 68 H 14 Q 12 42 18 34 Z" fill="#c9ccd0" />
        <path d="M20 26 H 40 L 42 34 Q 48 42 46 68 H 40 Q 42 44 36 34 L 35 26 Z" fill="#a8acb2" />
        <rect x="18" y="20" width="24" height="7" rx="2" fill="#dfe2e6" />
        <rect x="24" y="15" width="12" height="6" rx="2" fill="#b8bcc2" />
        <path d="M18 40 q -6 4 -2 10 M42 40 q 6 4 2 10" stroke="#8a8f96" strokeWidth="2.4" fill="none" />
        <path d="M15 54 H 45" stroke="#c8463a" strokeWidth="5" />
        <text x="30" y="56.6" textAnchor="middle" fontSize="5" fill="#fff" fontWeight="700">MILCH</text>
      </g>
    ),
  },
  honig: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <path d="M18 34 Q 14 50 18 68 H 42 Q 46 50 42 34 Z" fill="#e8a820" opacity="0.92" />
        <path d="M22 38 Q 20 50 22 62" stroke="#fff4c4" strokeWidth="2" opacity="0.6" fill="none" />
        <rect x="18" y="28" width="24" height="7" rx="1.5" fill="#f6efe2" />
        <path d="M14 30 Q 30 18 46 30 Q 38 34 30 30 Q 22 34 14 30 Z" fill="#c8463a" />
        {[18, 26, 34, 42].map((x) => <circle key={x} cx={x} cy={29} r="1.4" fill="#f6efe2" />)}
        <rect x="21" y="46" width="18" height="12" rx="2" fill="#f6efe2" />
        <path d="M27 49 l 3 -2 l 3 2 v 4 l -3 2 l -3 -2 Z" fill="#e8a820" />
        {/* Biene */}
        <ellipse cx="46" cy="20" rx="4" ry="3" fill="#f2c230" />
        <path d="M45 17.4 v 5.2 M47 17.4 v 5.2" stroke="#2a1d14" strokeWidth="1" />
        <ellipse cx="45" cy="16" rx="2.4" ry="1.6" fill="#fff" opacity="0.8" />
      </g>
    ),
  },
  apfelkiste: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        {[[14, 44], [24, 42], [34, 43], [44, 44], [19, 38], [29, 36], [39, 38]].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="5.6" fill={i % 3 === 2 ? '#8ab83a' : '#d93b2b'} />
            <circle cx={x - 1.8} cy={y - 1.8} r="1.4" fill="#fff" opacity="0.45" />
            <path d={`M${x} ${y - 5} v -3`} stroke="#5a3a1a" strokeWidth="1" />
          </g>
        ))}
        <rect x="6" y="46" width="48" height="22" fill="#c8945a" />
        <path d="M6 53 H54 M6 60 H54" stroke="#9a6a32" strokeWidth="1" />
        <rect x="6" y="46" width="48" height="22" fill="none" stroke="#7a4a22" strokeWidth="1.4" />
        <rect x="22" y="51" width="16" height="8" fill="#f6efe2" />
        <text x="30" y="57.4" textAnchor="middle" fontSize="5.4" fill="#c8463a" fontWeight="700">Äpfel</text>
      </g>
    ),
  },
  kuerbis: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <ellipse cx="30" cy="54" rx="24" ry="15" fill="#e8822a" />
        <ellipse cx="30" cy="54" rx="14" ry="15" fill="#f2923a" />
        <ellipse cx="30" cy="54" rx="5" ry="15" fill="#f8a24a" />
        <path d="M16 46 Q 14 56 18 64 M44 46 Q 46 56 42 64" stroke="#c8661a" strokeWidth="1.2" fill="none" />
        <path d="M28 40 q 0 -8 6 -10" stroke="#5a6a2a" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        <path d="M34 34 q 10 -6 14 2 q -8 4 -14 -2 Z" fill="#5f9e45" />
        <path d="M24 38 q -6 -4 -4 -10" stroke="#5f9e45" strokeWidth="1" fill="none" />
      </g>
    ),
  },
  brot: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <rect x="4" y="60" width="52" height="7" rx="3" fill="#a8703e" />
        <circle cx="54" cy="63.5" r="1.4" fill="#6a4220" />
        <path d="M10 60 Q 8 36 30 34 Q 52 36 50 60 Z" fill="#c8843a" />
        <path d="M12 58 Q 12 40 30 38 Q 48 40 48 58" fill="#d8984a" />
        {[20, 30, 40].map((x) => <path key={x} d={`M${x - 5} 44 q 5 -4 10 0`} stroke="#f2d29a" strokeWidth="2.4" fill="none" strokeLinecap="round" />)}
        {Array.from({ length: 10 }, (_, i) => <ellipse key={i} cx={16 + i * 3} cy={50 + (i % 3) * 2} rx="0.9" ry="0.5" fill="#f6efe2" />)}
      </g>
    ),
  },
  marmelade: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        {[[8, '#c8243a'], [30, '#6a2a6a'], [19, '#e8822a']].map(([x, c], i) => (
          <g key={i} transform={`translate(${x} ${i === 2 ? -10 : 0})`}>
            <rect x="2" y="44" width="18" height="24" rx="3" fill={String(c)} />
            <rect x="4" y="48" width="4" height="16" rx="1" fill="#fff" opacity="0.3" />
            <path d="M0 44 Q 11 34 22 44 Q 11 48 0 44 Z" fill="#f6efe2" />
            {[0, 1, 2, 3].map((k) => <path key={k} d={`M${2 + k * 5} 44 l 2.5 -3 l 2.5 3`} fill="#c8463a" />)}
            <rect x="5" y="54" width="12" height="7" rx="1" fill="#f6efe2" />
          </g>
        ))}
      </g>
    ),
  },
  // ---------- gross, links und rechts ----------
  sonnenblumen: {
    view: '0 0 100 160',
    draw: () => (
      <g>
        {[[30, 40, -6], [52, 22, 2], [72, 46, 8]].map(([x, y, r], i) => (
          <g key={i} transform={`rotate(${r} 50 130)`}>
            <path d={`M${x} ${Number(y) + 8} C ${Number(x) - 2} 80 ${50} 100 50 128`} stroke="#4f8a3a" strokeWidth="3" fill="none" />
            <Leaf x={Number(x) - 2} y={Number(y) + 40} rot={i % 2 ? 200 : -20} s={1.4} />
            <Leaf x={Number(x) + 2} y={Number(y) + 62} rot={i % 2 ? -20 : 200} s={1.3} c="#5f9e45" />
            <Sunflower x={Number(x)} y={Number(y)} r={13 - i} />
          </g>
        ))}
        {/* Zinkeimer */}
        <path d="M28 120 H 72 L 68 156 H 32 Z" fill="#a8acb2" />
        <path d="M28 120 H 72 L 71 128 H 29 Z" fill="#c9ccd0" />
        <path d="M30 140 H 70" stroke="#8a8f96" strokeWidth="1.4" />
        <path d="M26 124 q -6 -14 6 -18 M74 124 q 6 -14 -6 -18" stroke="#8a8f96" strokeWidth="1.6" fill="none" />
      </g>
    ),
  },
  mais: {
    view: '0 0 100 160',
    draw: () => (
      <g>
        {[[36, 14], [52, 4], [66, 18]].map(([x, top], i) => (
          <g key={i}>
            <path d={`M${x} 130 V ${top}`} stroke="#6a9a3a" strokeWidth="3.4" />
            {[0.25, 0.45, 0.65].map((f, k) => (
              <path
                key={k}
                d={`M${x} ${130 - (130 - Number(top)) * f} q ${k % 2 ? 20 : -20} -6 ${k % 2 ? 26 : -26} 18`}
                stroke={k % 2 ? '#7aaa4a' : '#5f9e45'}
                strokeWidth="5"
                fill="none"
                strokeLinecap="round"
              />
            ))}
            <path d={`M${x} ${top} l -4 -10 M${x} ${top} l 0 -12 M${x} ${top} l 4 -10`} stroke="#d8b860" strokeWidth="1.4" />
            <ellipse cx={Number(x) + 4} cy={110 - i * 8} rx="5" ry="12" fill="#f2c230" transform={`rotate(14 ${Number(x) + 4} ${110 - i * 8})`} />
            <path d={`M${Number(x) + 1} ${100 - i * 8} q 4 14 10 22 q -8 -4 -12 -18 Z`} fill="#8aba5a" />
          </g>
        ))}
        {/* Holzfass */}
        <path d="M26 122 Q 22 140 26 158 H 74 Q 78 140 74 122 Z" fill="#a8703e" />
        <path d="M24 130 H 76 M23 150 H 77" stroke="#5a5f66" strokeWidth="3" />
        {[38, 50, 62].map((x) => <path key={x} d={`M${x} 122 V 158`} stroke="#8a5a2e" strokeWidth="1.2" />)}
      </g>
    ),
  },
  apfelbaum: {
    view: '0 0 100 160',
    draw: () => (
      <g>
        <path d="M50 124 C 48 104 52 90 50 72 M50 96 C 42 88 38 80 34 70 M50 90 C 58 82 62 74 66 64" stroke="#7a5a3a" strokeWidth="4" fill="none" strokeLinecap="round" />
        {Array.from({ length: 16 }, (_, i) => {
          const a = (i * 137.5 * Math.PI) / 180;
          const rr = 6 + (i % 6) * 5;
          return <circle key={i} cx={50 + Math.cos(a) * rr * 1.3} cy={52 + Math.sin(a) * rr * 0.9} r="14" fill={i % 3 ? '#5f9e45' : '#4f8a3a'} />;
        })}
        {[[36, 46], [60, 40], [66, 60], [44, 62], [54, 54], [30, 60], [48, 34]].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="4.2" fill="#d93b2b" />
            <circle cx={x - 1.4} cy={y - 1.4} r="1" fill="#fff" opacity="0.5" />
          </g>
        ))}
        <path d="M30 122 h 40 l -4 34 h -32 Z" fill="#c8945a" />
        <path d="M31 132 h 38 M32 146 h 36" stroke="#8a5a2e" strokeWidth="1.4" />
        <rect x="27" y="118" width="46" height="6" rx="2" fill="#a8703e" />
      </g>
    ),
  },
  vogelscheuche: {
    view: '0 0 100 160',
    draw: () => (
      <g>
        <path d="M50 64 V 156" stroke="#8a5a2e" strokeWidth="4" />
        <path d="M18 78 H 82" stroke="#8a5a2e" strokeWidth="3.4" />
        {/* Hemd und Latzhose */}
        <path d="M30 72 H 70 L 74 84 L 66 86 L 66 118 H 34 L 34 86 L 26 84 Z" fill="#c8463a" />
        <path d="M30 76 h 40 M30 80 h 40 M38 72 v 46 M50 72 v 46 M62 72 v 46" stroke="#a8302a" strokeWidth="1" opacity="0.8" />
        <path d="M36 96 H 64 V 128 H 54 V 120 H 46 V 128 H 36 Z" fill="#4f78b0" />
        <path d="M38 96 L 36 74 M62 96 L 64 74" stroke="#4f78b0" strokeWidth="3" />
        <rect x="46" y="102" width="8" height="6" rx="1" fill="#e8b23a" opacity="0.8" />
        {/* Stroh an Aermeln */}
        {[16, 20, 24].map((y) => <path key={y} d={`M18 ${y + 60} l -8 ${y % 8 - 2}`} stroke="#e2c060" strokeWidth="1.6" />)}
        {[16, 20, 24].map((y) => <path key={y} d={`M82 ${y + 60} l 8 ${y % 8 - 2}`} stroke="#e2c060" strokeWidth="1.6" />)}
        {/* Kopf: Sack mit genaehtem Gesicht */}
        <circle cx="50" cy="56" r="14" fill="#e8d4a8" />
        <circle cx="44" cy="54" r="2" fill="#2a1d14" />
        <circle cx="56" cy="54" r="2" fill="#2a1d14" />
        <path d="M42 62 q 8 5 16 0" stroke="#2a1d14" strokeWidth="1.2" fill="none" strokeDasharray="2 1.4" />
        <path d="M38 66 l -4 6 M62 66 l 4 6 M44 70 l -1 4 M56 70 l 1 4" stroke="#e2c060" strokeWidth="1.6" />
        {/* Hut */}
        <ellipse cx="50" cy="44" rx="22" ry="5" fill="#c9a24a" />
        <path d="M38 44 Q 38 28 50 28 Q 62 28 62 44 Z" fill="#d8b45a" />
        <path d="M38 40 H 62" stroke="#c8463a" strokeWidth="3" />
        {/* Krähe auf dem Arm */}
        <ellipse cx="78" cy="72" rx="6" ry="4.4" fill="#2a2a32" />
        <circle cx="82" cy="68" r="3.4" fill="#2a2a32" />
        <path d="M85 68 l 3 1 l -3 1 Z" fill="#e8a23a" />
        <path d="M72 73 l -5 2 l 5 1 Z" fill="#2a2a32" />
      </g>
    ),
  },
};
