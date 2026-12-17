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
