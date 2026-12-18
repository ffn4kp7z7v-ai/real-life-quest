// Deko fuer den Grossstadt-Kiosk. Haengend/Wand: viewBox 60x100, Stehend: 60x70, Fenster: 100x160.
import type { ReactNode } from 'react';

function Leaf({ x, y, rot, s = 1, c = '#3f8a4a' }: { x: number; y: number; rot: number; s?: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 0 C 4 -5 12 -5 16 0 C 12 5 4 5 0 0 Z" fill={c} />
    </g>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <g>
      <path d="M30 8 L 10 26 M30 8 L 50 26" stroke="#a89878" strokeWidth="1" />
      <circle cx="30" cy="8" r="2" fill="#6b5a45" />
      <rect x="3" y="24" width="54" height="68" rx="1" fill="#b8892e" />
      <rect x="6" y="27" width="48" height="62" fill="#8a6420" />
      <rect x="8" y="29" width="44" height="58" fill="#f4ecd8" />
      {children}
    </g>
  );
}

export const DECO_CITY: Record<string, { view: string; draw: () => ReactNode }> = {
  blumenampel: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 0 V 20 M30 20 L 14 52 M30 20 L 46 52 M30 20 L 30 52" stroke="#c9b48a" strokeWidth="1.2" />
        <path d="M12 52 H 48 L 44 70 H 16 Z" fill="#d07a4a" />
        <rect x="10" y="48" width="40" height="6" rx="2" fill="#e08a58" />
        {[[16, 58, 100], [44, 58, 80], [12, 66, 110], [48, 66, 70], [20, 74, 95], [40, 74, 85]].map(([x, y, a], i) => (
          <g key={i}>
            <path d={`M${x} ${y} q ${i % 2 ? 4 : -4} 14 ${i % 2 ? 2 : -2} 24`} stroke="#3f8a4a" strokeWidth="1.2" fill="none" />
            <Leaf x={Number(x)} y={Number(y) + 10} rot={Number(a)} s={0.7} />
            <Leaf x={Number(x) + (i % 2 ? 2 : -2)} y={Number(y) + 20} rot={Number(a) + 20} s={0.6} c="#57a45f" />
          </g>
        ))}
        {[[22, 46], [30, 44], [38, 46]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3.6" fill={['#e2384a', '#f26fa0', '#e2384a'][i]} />
        ))}
      </g>
    ),
  },
  gluehbirne: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 0 V 40" stroke="#2b2b2b" strokeWidth="1.6" />
        <path d="M16 52 Q 30 30 44 52 Z" fill="#2f5d4a" />
        <rect x="27" y="38" width="6" height="8" fill="#2b2b2b" />
        <circle cx="30" cy="62" r="18" fill="#ffd970" opacity="0.25" />
        <path d="M24 52 h 12 v 4 q 6 6 0 14 h -12 q -6 -8 0 -14 Z" fill="#ffe9a8" opacity="0.9" />
        <path d="M27 56 q 3 6 0 10 M33 56 q -3 6 0 10" stroke="#c9861a" strokeWidth="1" fill="none" />
      </g>
    ),
  },
  efeu: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 0 C 26 20 36 36 28 54 C 22 68 32 80 28 98" stroke="#5a4a2a" strokeWidth="1.4" fill="none" />
        {Array.from({ length: 11 }, (_, i) => (
          <Leaf key={i} x={30 + (i % 2 ? 2 : -2) + Math.sin(i) * 4} y={8 + i * 8.5} rot={i % 2 ? 20 : 160} s={0.9} c={i % 3 ? '#3f8a4a' : '#2f6e3a'} />
        ))}
      </g>
    ),
  },
  gemaelde_skyline: {
    view: '0 0 60 100',
    draw: () => (
      <Frame>
        <rect x="8" y="29" width="44" height="40" fill="#f2b26a" />
        <rect x="8" y="29" width="44" height="18" fill="#e8806a" />
        <circle cx="38" cy="56" r="7" fill="#ffe08a" />
        <path d="M8 87 V 62 h 6 v -8 h 5 v 12 h 4 v -18 h 3 l 1 -6 l 1 6 h 3 v 22 h 5 v -10 h 6 v 14 h 6 v 25 Z" fill="#3a2f4a" />
        <rect x="8" y="80" width="44" height="7" fill="#4a7aa8" />
      </Frame>
    ),
  },
  gemaelde_blumen: {
    view: '0 0 60 100',
    draw: () => (
      <Frame>
        <rect x="8" y="29" width="44" height="58" fill="#2f4a5a" />
        <path d="M22 86 L 24 68 H 36 L 38 86 Z" fill="#c9d8e0" />
        <path d="M30 68 V 54 M30 66 L 20 50 M30 66 L 40 48" stroke="#3f8a4a" strokeWidth="1.4" />
        {[[30, 50, '#f2c14e'], [20, 47, '#e2384a'], [40, 45, '#f26fa0'], [26, 40, '#ffffff'], [36, 38, '#e2384a']].map(([x, y, c], i) => (
          <g key={i}>
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx={Number(x)} cy={Number(y) - 3} rx="2.2" ry="3.4" fill={String(c)} transform={`rotate(${a} ${x} ${y})`} />
            ))}
            <circle cx={Number(x)} cy={Number(y)} r="1.6" fill="#6b4a1e" />
          </g>
        ))}
      </Frame>
    ),
  },
  gemaelde_abstrakt: {
    view: '0 0 60 100',
    draw: () => (
      <Frame>
        <rect x="8" y="29" width="44" height="58" fill="#f4ecd8" />
        <rect x="10" y="31" width="20" height="26" fill="#d63a2f" />
        <rect x="32" y="31" width="18" height="12" fill="#f2c14e" />
        <rect x="32" y="45" width="18" height="40" fill="#f4ecd8" />
        <rect x="10" y="59" width="12" height="26" fill="#2f5aa8" />
        <rect x="24" y="59" width="6" height="26" fill="#f4ecd8" />
        <path d="M30 29 V 87 M8 58 H 52 M22 58 V 87 M32 44 H 52" stroke="#1b1b1b" strokeWidth="2.4" />
      </Frame>
    ),
  },
  wanduhr: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <rect x="27" y="10" width="6" height="18" fill="#3a3f46" />
        <circle cx="30" cy="52" r="26" fill="#3a3f46" />
        <circle cx="30" cy="52" r="22" fill="#fbfaf6" />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x="29" y="32" width="2" height={i % 3 ? 3 : 6} fill="#1b1b1b" transform={`rotate(${i * 30} 30 52)`} />
        ))}
        <path d="M30 52 L 30 38" stroke="#1b1b1b" strokeWidth="2.6" strokeLinecap="round" className="clock-min" style={{ transformOrigin: '30px 52px' }} />
        <path d="M30 52 L 40 52" stroke="#1b1b1b" strokeWidth="3" strokeLinecap="round" />
        <path d="M30 56 L 30 36" stroke="#d63a2f" strokeWidth="1.2" className="clock-sec" style={{ transformOrigin: '30px 52px' }} />
        <circle cx="30" cy="52" r="2" fill="#d63a2f" />
      </g>
    ),
  },
  geranie: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <rect x="6" y="48" width="48" height="18" rx="2" fill="#b5764a" />
        <rect x="4" y="44" width="52" height="6" rx="2" fill="#c98a5c" />
        {[12, 22, 32, 42, 50].map((x, i) => (
          <g key={x}>
            <Leaf x={x - 4} y={44} rot={-30 - i * 10} s={0.9} />
            <Leaf x={x + 2} y={42} rot={-140 + i * 8} s={0.8} c="#57a45f" />
          </g>
        ))}
        {[[14, 28], [28, 22], [42, 28], [22, 34], [36, 34]].map(([x, y], i) => (
          <g key={i}>
            <path d={`M${x} ${y + 4} V 44`} stroke="#3f8a4a" strokeWidth="1.2" />
            {[[0, 0], [3, 2], [-3, 2], [0, 4], [2, -2], [-2, -2]].map(([dx, dy], k) => (
              <circle key={k} cx={x + dx} cy={y + dy} r="2.4" fill={i % 2 ? '#e8455a' : '#d6263a'} />
            ))}
          </g>
        ))}
      </g>
    ),
  },
  kraeuter: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <path d="M16 46 L44 46 L41 68 L19 68 Z" fill="#e9e4dc" />
        <rect x="13" y="42" width="34" height="7" rx="2" fill="#f4f1ec" />
        <rect x="22" y="54" width="16" height="8" rx="1" fill="#fff" stroke="#a8a196" strokeWidth="0.5" />
        <text x="30" y="60.4" textAnchor="middle" fontSize="5" fill="#5a5a5a" fontWeight="700">Basilikum</text>
        {[[-120, 34], [-60, 32], [-150, 26], [-30, 24], [-95, 18], [-80, 30], [-110, 22]].map(([a, y], i) => (
          <g key={i}>
            <path d={`M30 44 L ${30 + Math.cos((Number(a) * Math.PI) / 180) * (44 - Number(y))} ${y}`} stroke="#4f8f3a" strokeWidth="1" />
            <ellipse cx={30 + Math.cos((Number(a) * Math.PI) / 180) * (44 - Number(y))} cy={Number(y)} rx="5" ry="3.4" fill={i % 2 ? '#5fae4a' : '#4f9a3a'} transform={`rotate(${Number(a) + 90} ${30 + Math.cos((Number(a) * Math.PI) / 180) * (44 - Number(y))} ${y})`} />
          </g>
        ))}
      </g>
    ),
  },
  tischlampe: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <ellipse cx="30" cy="38" rx="22" ry="20" fill="#ffd970" opacity="0.2" />
        <ellipse cx="30" cy="66" rx="12" ry="3" fill="#2f5d4a" />
        <path d="M30 64 V 34" stroke="#b8892e" strokeWidth="2.4" />
        <path d="M16 34 L 22 14 H 38 L 44 34 Z" fill="#f2e2b0" stroke="#b8892e" strokeWidth="1.2" />
        <path d="M16 34 H 44" stroke="#ffe9a8" strokeWidth="2" />
        <path d="M34 40 l 4 10" stroke="#b8892e" strokeWidth="1" />
        <circle cx="38" cy="51" r="1.6" fill="#b8892e" />
      </g>
    ),
  },
  gruenlilie: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 0 V 22 M30 22 L 16 46 M30 22 L 44 46" stroke="#c9b48a" strokeWidth="1.2" />
        {[-60, -36, -14, 8, 30, 54].map((r) => (
          <path key={r} d="M0 0 q -3 -12 2 -24" stroke="#7cbf5a" strokeWidth="3" fill="none" strokeLinecap="round" transform={`translate(30 46) rotate(${r})`} />
        ))}
        {[[14, 1], [46, -1], [22, 1], [38, -1]].map(([x, d], i) => (
          <g key={i}>
            <path d={`M${x} 54 q ${d * 6} 14 ${d * 2} ${24 + i * 4}`} stroke="#9ccf6a" strokeWidth="1.1" fill="none" />
            <g transform={`translate(${Number(x) + Number(d) * 2} ${78 + i * 4})`}>
              {[-50, -20, 10, 40].map((r) => <path key={r} d="M0 0 q -1 -6 1 -10" stroke="#7cbf5a" strokeWidth="2" fill="none" transform={`rotate(${r})`} />)}
            </g>
          </g>
        ))}
        <path d="M16 44 h 28 l -3 16 h -22 Z" fill="#f1ece2" />
        <rect x="14" y="42" width="32" height="5" rx="2" fill="#fbf8f2" />
      </g>
    ),
  },
  makramee: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <circle cx="30" cy="4" r="3" fill="none" stroke="#e8dcc0" strokeWidth="1.6" />
        <path d="M30 7 L 14 40 M30 7 L 46 40 M30 7 L 24 40 M30 7 L 36 40" stroke="#efe4c8" strokeWidth="1.4" />
        <path d="M17 24 L 24 30 L 31 24 M29 24 L 36 30 L 43 24" stroke="#efe4c8" strokeWidth="1.4" fill="none" />
        {[-70, -45, -20, 0, 20, 45, 70].map((r, i) => (
          <path key={r} d={`M0 0 q 6 -8 ${10 + (i % 2) * 4} 0`} stroke="#3f8a4a" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeDasharray="2.6 1.2" transform={`translate(30 42) rotate(${r - 90})`} />
        ))}
        <path d="M14 40 h 32 q 0 18 -16 18 q -16 0 -16 -18 Z" fill="#a9b6a0" />
        <path d="M30 58 V 66 M26 58 L 24 68 M34 58 L 36 68" stroke="#efe4c8" strokeWidth="1.4" />
        {[-14, -6, 4, 12].map((dx) => <path key={dx} d={`M${30 + dx} 56 q ${dx * 0.2} 12 ${dx * 0.5} 22`} stroke="#3f8a4a" strokeWidth="2" fill="none" strokeDasharray="2.6 1.2" />)}
      </g>
    ),
  },
  erbsenranke: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 0 V 18 M30 18 L 18 40 M30 18 L 42 40" stroke="#c9b48a" strokeWidth="1.2" />
        <path d="M17 40 h 26 l -2 10 h -22 Z" fill="#c4b49c" />
        <rect x="15" y="38" width="30" height="4" rx="2" fill="#d6c8b0" />
        {[[20, 0.9], [26, 1.2], [33, 1], [40, 0.8]].map(([x, len], i) => (
          <g key={i}>
            <path d={`M${x} 48 q ${i % 2 ? 3 : -3} ${24 * Number(len)} 0 ${48 * Number(len)}`} stroke="#6f9a5a" strokeWidth="0.9" fill="none" />
            {Array.from({ length: Math.round(8 * Number(len)) }, (_, k) => (
              <circle key={k} cx={Number(x) + (k % 2 ? 1.6 : -1.6)} cy={52 + k * 5.6} r="2.2" fill={k % 3 ? '#7fb55e' : '#94c574'} />
            ))}
          </g>
        ))}
      </g>
    ),
  },
  skateboard: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 2 v 6" stroke="#6b5a45" strokeWidth="1.4" />
        <rect x="17" y="8" width="26" height="86" rx="13" fill="#2b2b33" />
        <rect x="19" y="10" width="22" height="82" rx="11" fill="#e2573a" />
        <path d="M19 40 L 41 30 V 46 L 19 56 Z" fill="#ffd166" />
        <path d="M19 62 L 41 52 V 60 L 19 70 Z" fill="#2fa9a0" />
        <circle cx="30" cy="22" r="3" fill="#fff" opacity="0.8" />
        {[24, 76].map((y) => (
          <g key={y}>
            <rect x="12" y={y - 2} width="36" height="4" rx="2" fill="#9aa0a8" />
            <circle cx="12" cy={y} r="4.4" fill="#f4e6c8" /><circle cx="48" cy={y} r="4.4" fill="#f4e6c8" />
          </g>
        ))}
      </g>
    ),
  },
  eistuete: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 2 V 10" stroke="#555" strokeWidth="1.2" />
        <rect x="6" y="10" width="48" height="84" rx="6" fill="#1f2a33" />
        <circle cx="30" cy="40" r="26" fill="#ff8fc8" opacity="0.14" />
        <path d="M18 48 L 30 84 L 42 48" fill="none" stroke="#ffb347" strokeWidth="2.6" strokeLinejoin="round" className="neon-tube" />
        <path d="M22 56 L 36 52 M24 64 L 34 61 M27 72 L 32 70" stroke="#ffb347" strokeWidth="1.6" className="neon-tube" />
        <path d="M16 48 q -4 -12 6 -16 q 2 -12 16 -8 q 12 2 8 14 q 6 6 0 10 Z" fill="none" stroke="#ff7ac0" strokeWidth="2.6" strokeLinejoin="round" className="neon-tube" />
        <path d="M30 22 q 2 -6 6 -6" stroke="#ff4a5a" strokeWidth="2.4" fill="none" className="neon-tube" />
        <circle cx="37" cy="15" r="2.4" fill="#ff4a5a" className="neon-tube" />
      </g>
    ),
  },
  ubahnplan: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 8 L 10 24 M30 8 L 50 24" stroke="#a89878" strokeWidth="1" />
        <circle cx="30" cy="8" r="2" fill="#6b5a45" />
        <rect x="5" y="22" width="50" height="72" rx="2" fill="#2f5d8a" />
        <rect x="8" y="25" width="44" height="66" fill="#f7f4ec" />
        <rect x="8" y="25" width="44" height="9" fill="#2f5d8a" />
        <rect x="11" y="27" width="6" height="5" fill="#fff" /><path d="M12 31 V 28 l 2 2 l 2 -2 v 3" stroke="#2f5d8a" strokeWidth="0.9" fill="none" />
        <path d="M12 46 H 30 L 46 62" stroke="#e2384a" strokeWidth="2.6" fill="none" />
        <path d="M20 38 V 86" stroke="#2fa05a" strokeWidth="2.6" />
        <path d="M12 76 Q 30 64 48 80" stroke="#f2b134" strokeWidth="2.6" fill="none" />
        <path d="M38 40 L 30 60 L 34 86" stroke="#6a4fb0" strokeWidth="2.6" fill="none" />
        {[[20, 46], [30, 46], [46, 62], [20, 70], [32, 66], [34, 86], [20, 86]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill="#fff" stroke="#333" strokeWidth="1" />
        ))}
      </g>
    ),
  },
  tulpen: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        {[[20, 14, '#e2384a', -10], [30, 8, '#f6a6c1', 0], [40, 16, '#ffd166', 12]].map(([x, top, c, r], i) => (
          <g key={i}>
            <path d={`M30 52 Q ${Number(x) - 2} 34 ${x} ${Number(top) + 8}`} stroke="#4f8a3a" strokeWidth="1.8" fill="none" />
            <path d={`M${Number(x) - 5} ${Number(top) + 2} q 0 8 5 9 q 5 -1 5 -9 l -2.5 3 l -2.5 -4 l -2.5 4 Z`} fill={String(c)} transform={`rotate(${r} ${x} ${Number(top) + 6})`} />
          </g>
        ))}
        <path d="M24 44 q -8 -10 -6 -20 q 6 8 8 20 Z M36 44 q 8 -10 6 -20 q -6 8 -8 20 Z" fill="#5f9a46" />
        <path d="M20 40 h 20 l 2 26 q -12 4 -24 0 Z" fill="#d6eef2" opacity="0.65" stroke="#a6cfd6" strokeWidth="1.2" />
        <path d="M21 52 h 18 l 1 13 q -10 3 -20 0 Z" fill="#9fd3de" opacity="0.6" />
      </g>
    ),
  },
  tassenkaktus: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <path d="M30 46 V 22 q 0 -6 5 -6 q 5 0 5 6 V 46" fill="#5f9a56" transform="translate(-5 0)" />
        <path d="M25 34 h -5 q -4 0 -4 -4 v -6 q 0 -3 3 -3 q 3 0 3 3 v 4 h 3" fill="#5f9a56" />
        <path d="M30 24 v 20 M27 26 v 18 M33 26 v 18" stroke="#3f7a3a" strokeWidth="0.6" />
        <circle cx="30" cy="15" r="3" fill="#ff7aa8" />
        <path d="M14 44 h 32 l -3 20 q -13 4 -26 0 Z" fill="#fbf8f2" />
        <path d="M46 48 q 9 0 8 7 q -1 6 -9 5" stroke="#fbf8f2" strokeWidth="3.2" fill="none" />
        <path d="M16 50 h 28" stroke="#2f7d5b" strokeWidth="2.4" />
        <ellipse cx="30" cy="44" rx="16" ry="2.4" fill="#6b4a2a" />
      </g>
    ),
  },
  zitronenbaum: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <path d="M30 48 V 26" stroke="#7a5a3a" strokeWidth="2.6" />
        <circle cx="30" cy="20" r="15" fill="#3f8a4a" />
        <circle cx="22" cy="16" r="8" fill="#4f9a56" /><circle cx="38" cy="22" r="8" fill="#357a40" />
        {[[22, 22], [36, 14], [32, 28], [18, 12]].map(([x, y]) => <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="3.4" ry="2.6" fill="#ffd93a" />)}
        <path d="M16 46 L44 46 L40 68 L20 68 Z" fill="#c2643b" />
        <rect x="13" y="42" width="34" height="7" rx="2" fill="#d9784d" />
      </g>
    ),
  },
  radio: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <path d="M44 26 L 54 4" stroke="#555" strokeWidth="1.4" />
        <rect x="6" y="26" width="48" height="38" rx="8" fill="#b5462f" />
        <rect x="10" y="30" width="22" height="30" rx="4" fill="#e9dcc0" />
        {[34, 38, 42, 46, 50, 54].map((y) => <path key={y} d={`M12 ${y} h 18`} stroke="#b9a67e" strokeWidth="1.4" />)}
        <rect x="35" y="31" width="15" height="8" rx="2" fill="#f4e6b0" />
        <path d="M38 35 h 9" stroke="#b5462f" strokeWidth="0.8" /><path d="M42 32 v 6" stroke="#e2384a" strokeWidth="1.2" />
        <circle cx="39" cy="50" r="4" fill="#f4e6c8" /><circle cx="48" cy="50" r="4" fill="#f4e6c8" />
        <rect x="10" y="63" width="6" height="4" rx="1" fill="#5a2a1a" /><rect x="44" y="63" width="6" height="4" rx="1" fill="#5a2a1a" />
      </g>
    ),
  },
  espresso: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <path d="M22 12 q 4 -6 0 -10 M30 12 q 4 -6 0 -10" stroke="#ddd" strokeWidth="1.4" fill="none" opacity="0.8" />
        <path d="M20 16 h 20 l -4 18 h -12 Z" fill="#b9bec4" />
        <path d="M18 14 h 24 v 3 h -24 Z" fill="#8f959c" />
        <circle cx="30" cy="11" r="2.4" fill="#2b2b2b" />
        <path d="M24 34 h 12 l 6 30 h -24 Z" fill="#c9ced4" />
        <path d="M22 34 h 16 v 3 h -16 Z" fill="#8f959c" />
        <path d="M42 22 q 10 4 2 18" stroke="#2b2b2b" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        <path d="M20 22 l -7 -4" stroke="#8f959c" strokeWidth="3" strokeLinecap="round" />
        <path d="M27 40 v 20" stroke="#fff" strokeWidth="2" opacity="0.5" />
      </g>
    ),
  },
  olivenbaum: {
    view: '0 0 100 160',
    draw: () => (
      <g>
        <path d="M50 120 C 44 100 56 90 48 70 C 44 60 40 50 36 40 M50 96 C 58 84 62 64 66 46 M48 78 C 54 66 52 52 50 34" stroke="#8a7a62" strokeWidth="3.6" fill="none" strokeLinecap="round" />
        {Array.from({ length: 46 }, (_, i) => {
          const a = (i * 137.5 * Math.PI) / 180;
          const rr = 8 + (i % 8) * 3.6;
          return (
            <ellipse key={i} cx={50 + Math.cos(a) * rr * 1.25} cy={46 + Math.sin(a) * rr * 0.85} rx="5.6" ry="1.9" transform={`rotate(${(i * 53) % 180} ${50 + Math.cos(a) * rr * 1.25} ${46 + Math.sin(a) * rr * 0.85})`} fill={i % 3 ? '#8aa27a' : '#6f8a62'} />
          );
        })}
        {[[38, 50], [60, 40], [56, 62], [44, 34]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill="#3d3a5a" />)}
        <path d="M30 118 L70 118 L66 156 L34 156 Z" fill="#a8553a" />
        <rect x="26" y="112" width="48" height="8" rx="2" fill="#bd6a4a" />
      </g>
    ),
  },
  bogenhanf: {
    view: '0 0 100 160',
    draw: () => (
      <g>
        {[[-22, 70, -8], [-12, 50, -4], [-2, 36, 0], [8, 44, 4], [18, 60, 8], [26, 78, 12]].map(([dx, top, r], i) => (
          <g key={i} transform={`rotate(${r} ${50 + Number(dx)} 120)`}>
            <path d={`M${44 + Number(dx)} 120 C ${42 + Number(dx)} ${Number(top) + 30} ${48 + Number(dx)} ${Number(top)} ${50 + Number(dx)} ${top} C ${52 + Number(dx)} ${Number(top)} ${58 + Number(dx)} ${Number(top) + 30} ${56 + Number(dx)} 120 Z`} fill={i % 2 ? '#4f7f3f' : '#5f8f4a'} />
            <path d={`M${45 + Number(dx)} 118 C ${44 + Number(dx)} ${Number(top) + 30} ${48 + Number(dx)} ${Number(top) + 4} ${50 + Number(dx)} ${Number(top) + 2}`} stroke="#d8e070" strokeWidth="1.4" fill="none" />
            {[0.3, 0.5, 0.7].map((f) => <path key={f} d={`M${46 + Number(dx)} ${Number(top) + (120 - Number(top)) * f} h 8`} stroke="#3a6030" strokeWidth="1" opacity="0.6" />)}
          </g>
        ))}
        <path d="M30 120 h 40 l -3 36 h -34 Z" fill="#3a3f45" />
        <rect x="27" y="116" width="46" height="7" rx="2" fill="#4a5058" />
      </g>
    ),
  },
  ficus: {
    view: '0 0 100 160',
    draw: () => (
      <g>
        <path d="M50 120 C 46 100 54 80 48 60 M48 90 C 40 80 36 70 34 56 M50 84 C 60 74 64 62 66 50" stroke="#7a5a3a" strokeWidth="3" fill="none" />
        {Array.from({ length: 34 }, (_, i) => {
          const a = (i * 137.5 * Math.PI) / 180;
          const rr = 10 + (i % 7) * 4.2;
          return <Leaf key={i} x={50 + Math.cos(a) * rr * 1.2} y={56 + Math.sin(a) * rr * 0.9} rot={(i * 47) % 360} s={0.95} c={i % 3 ? '#3f8a4a' : '#2f6e3a'} />;
        })}
        <path d="M28 118 L72 118 L66 156 L34 156 Z" fill="#e9e4dc" />
        <rect x="24" y="112" width="52" height="8" rx="2" fill="#f4f1ec" />
        <path d="M30 128 H 70" stroke="#2f7d5b" strokeWidth="3" />
      </g>
    ),
  },
  stehlampe: {
    view: '0 0 100 160',
    draw: () => (
      <g>
        <ellipse cx="54" cy="30" rx="36" ry="30" fill="#ffd970" opacity="0.18" />
        <ellipse cx="50" cy="154" rx="20" ry="4" fill="#2b2b2b" />
        <path d="M50 152 V 40" stroke="#2b2b2b" strokeWidth="3.4" />
        <path d="M50 40 Q 50 22 66 20" stroke="#2b2b2b" strokeWidth="3" fill="none" />
        <path d="M54 20 L 60 6 H 76 L 82 20 Z" fill="#f2b134" />
        <path d="M58 20 H 78" stroke="#fff4c4" strokeWidth="2.4" />
      </g>
    ),
  },
};
