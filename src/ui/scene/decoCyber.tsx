// Deko fuer die Neon-Bar. Haengend/Wand: viewBox 60x100, Stehend: 60x70, Fenster: 100x160.
import type { ReactNode } from 'react';

const C = '#3ef2ff';
const P = '#ff3ec8';
const Y = '#ffe14a';

/** Hologramm-Blatt: halbtransparent mit hellem Rand */
function HoloLeaf({ x, y, rot, s = 1, c = C }: { x: number; y: number; rot: number; s?: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 0 C 6 -7 18 -7 26 0 C 18 7 6 7 0 0 Z" fill={c} fillOpacity="0.28" stroke={c} strokeWidth="1.1" />
      <path d="M2 0 H 24" stroke={c} strokeWidth="0.7" opacity="0.8" />
    </g>
  );
}

function Projector({ y = 58 }: { y?: number }) {
  return (
    <g>
      <ellipse cx="30" cy={y + 9} rx="16" ry="3" fill="#000" opacity="0.25" />
      <path d={`M16 ${y} h 28 l -3 10 h -22 Z`} fill="#2b2838" />
      <rect x="14" y={y - 3} width="32" height="4" rx="2" fill="#4a4560" />
      <ellipse cx="30" cy={y - 3} rx="9" ry="1.6" fill={C} className="neon-tube" />
      <path d={`M21 ${y - 3} L 12 ${y - 40} L 48 ${y - 40} L 39 ${y - 3} Z`} fill={C} opacity="0.07" />
    </g>
  );
}

export const DECO_CYBER: Record<string, { view: string; draw: () => ReactNode }> = {
  neonroehre: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M14 0 V 34 M46 0 V 34" stroke="#555" strokeWidth="1.2" />
        <rect x="6" y="34" width="48" height="7" rx="3.5" fill="#2b2838" />
        <rect x="8" y="42" width="44" height="5" rx="2.5" fill={P} className="neon-tube" />
        <rect x="8" y="42" width="44" height="2" rx="1" fill="#ffd6f2" />
        <path d="M8 48 L 0 96 H 60 L 52 48 Z" fill={P} opacity="0.12" />
      </g>
    ),
  },
  kabel: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M10 0 C 8 30 22 40 14 70 C 10 84 18 92 16 98" stroke="#1d1a26" strokeWidth="3" fill="none" />
        <path d="M30 0 C 34 26 24 44 32 62 C 36 72 30 80 32 88" stroke="#2b2838" strokeWidth="3" fill="none" />
        <path d="M50 0 C 52 20 42 38 48 56 C 52 66 46 72 48 80" stroke="#1d1a26" strokeWidth="3" fill="none" />
        {[[11, 30, C], [18, 52, P], [14, 78, Y], [30, 22, P], [28, 48, C], [33, 74, C], [49, 18, Y], [45, 44, P], [48, 66, C]].map(([x, y, c], i) => (
          <circle key={i} cx={Number(x)} cy={Number(y)} r="2.6" fill={String(c)} className="blink neon-tube" style={{ animationDelay: `${-i * 0.4}s` }} />
        ))}
      </g>
    ),
  },
  neonherz: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 8 L 14 30 M30 8 L 46 30" stroke="#666" strokeWidth="1" />
        <circle cx="30" cy="8" r="2" fill="#555" />
        <rect x="4" y="28" width="52" height="50" rx="6" fill="#120d22" />
        <path d="M30 70 C 6 54 10 34 22 36 C 27 37 29 41 30 44 C 31 41 33 37 38 36 C 50 34 54 54 30 70 Z" fill="none" stroke={P} strokeWidth="3" className="neon-tube" />
        <path d="M30 64 C 14 52 16 40 23 41" fill="none" stroke="#ffd6f2" strokeWidth="1" />
      </g>
    ),
  },
  offen: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 6 L 10 30 M30 6 L 50 30" stroke="#666" strokeWidth="1" />
        <circle cx="30" cy="6" r="2" fill="#555" />
        <rect x="2" y="30" width="56" height="34" rx="6" fill="#120d22" stroke="#2b2838" strokeWidth="2" />
        <text x="30" y="53" textAnchor="middle" fontSize="15" fontWeight="900" fill={C} className="neon-text flicker" letterSpacing="1">OFFEN</text>
        <path d="M8 58 H 52" stroke={P} strokeWidth="1.6" className="neon-tube" />
      </g>
    ),
  },
  monitor: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 4 V 22" stroke="#444" strokeWidth="3" />
        <rect x="2" y="22" width="56" height="44" rx="4" fill="#2b2838" />
        <rect x="6" y="26" width="48" height="36" rx="2" fill="#07130f" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x="9" y={30 + i * 5} width={12 + ((i * 17) % 30)} height="2.2" fill="#39ff88" opacity={0.5 + (i % 3) * 0.2} className="blink" style={{ animationDelay: `${-i * 0.3}s` }} />
        ))}
        <rect x="9" y="58" width="5" height="2" fill="#39ff88" className="blink" />
        <rect x="22" y="66" width="16" height="4" fill="#2b2838" />
      </g>
    ),
  },
  holopflanze: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <Projector />
        <g className="flicker">
          <path d="M30 54 V 18" stroke={C} strokeWidth="1.4" opacity="0.8" />
          <HoloLeaf x={30} y={46} rot={-150} />
          <HoloLeaf x={30} y={40} rot={-30} />
          <HoloLeaf x={30} y={32} rot={-160} s={0.85} />
          <HoloLeaf x={30} y={26} rot={-25} s={0.85} />
          <HoloLeaf x={30} y={18} rot={-90} s={0.7} c={P} />
          <path d="M12 44 H 48 M14 30 H 46" stroke={C} strokeWidth="0.5" opacity="0.4" />
        </g>
      </g>
    ),
  },
  lavalampe: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <ellipse cx="30" cy="40" rx="20" ry="26" fill={P} opacity="0.15" />
        <path d="M20 66 L 24 54 H 36 L 40 66 Z" fill="#3a3548" />
        <path d="M24 54 L 21 26 Q 30 14 39 26 L 36 54 Z" fill="#5a1d6e" />
        <ellipse cx="29" cy="44" rx="5" ry="6" fill={P} className="hover" />
        <ellipse cx="33" cy="30" rx="3.5" ry="4.5" fill={Y} className="hover" style={{ animationDelay: '-1.2s' }} />
        <path d="M24 16 L 25 22 H 35 L 36 16 Z" fill="#3a3548" />
      </g>
    ),
  },
  winkekatze: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <rect x="14" y="58" width="32" height="10" rx="3" fill="#2b2838" />
        <rect x="16" y="60" width="28" height="2" fill={C} className="neon-tube" />
        <ellipse cx="30" cy="48" rx="14" ry="12" fill="#d6dbe3" />
        <g className="wave" style={{ transformOrigin: '42px 40px' }}>
          <path d="M42 40 L 48 22" stroke="#d6dbe3" strokeWidth="6" strokeLinecap="round" />
          <circle cx="48" cy="21" r="3.6" fill="#ffffff" />
        </g>
        <circle cx="30" cy="28" r="12" fill="#e3e7ec" />
        <path d="M20 22 L 19 12 L 27 18 Z M40 22 L 41 12 L 33 18 Z" fill="#e3e7ec" />
        <rect x="22" y="25" width="16" height="5" rx="2.5" fill="#1b2230" />
        <rect x="24" y="26.4" width="4" height="2.2" rx="1" fill={C} />
        <rect x="32" y="26.4" width="4" height="2.2" rx="1" fill={C} />
        <circle cx="30" cy="48" r="5" fill={Y} />
        <circle cx="30" cy="48" r="2" fill="#b8860b" />
      </g>
    ),
  },
  ledampel: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 0 V 20 M30 20 L 16 44 M30 20 L 44 44" stroke="#5a5570" strokeWidth="1.2" />
        {[[14, -1], [22, -1], [38, 1], [46, 1]].map(([x, d], i) => (
          <g key={i}>
            <path d={`M${x} 52 q ${Number(d) * 5} 16 ${Number(d) * 2} ${30 + (i % 2) * 10}`} stroke="#2f8a5a" strokeWidth="1.4" fill="none" />
            {[0, 1, 2, 3].map((k) => <circle key={k} cx={Number(x) + Number(d) * (k % 2 ? 3 : 1)} cy={58 + k * 8 + (i % 2) * 2} r="2.2" fill={k % 2 ? C : '#3dff9a'} className="neon-tube" />)}
          </g>
        ))}
        <path d="M14 44 h 32 l -3 12 h -26 Z" fill="#2b2838" />
        <path d="M14 44 h 32" stroke={P} strokeWidth="1.8" className="neon-tube" />
        {[-40, -14, 12, 38].map((r) => <path key={r} d="M0 0 q 2 -8 0 -14" stroke="#3dff9a" strokeWidth="2.4" fill="none" strokeLinecap="round" transform={`translate(30 44) rotate(${r})`} />)}
      </g>
    ),
  },
  leuchtranke: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 0 V 10" stroke="#5a5570" strokeWidth="1.2" />
        <rect x="20" y="10" width="20" height="6" rx="2" fill="#2b2838" />
        {[[22, -1, '#3dff9a'], [30, 1, C], [38, -1, '#3dff9a']].map(([x, d, c], i) => (
          <g key={i}>
            <path d={`M${x} 16 C ${Number(x) + Number(d) * 10} 36 ${Number(x) - Number(d) * 8} 60 ${Number(x) + Number(d) * 4} ${80 + i * 6}`} stroke={String(c)} strokeWidth="1.4" fill="none" className="neon-tube" />
            {[24, 38, 52, 66, 78].map((y, k) => (
              <path key={y} d="M0 0 C 4 -3 9 -2 10 1 C 6 3 2 3 0 0 Z" fill={String(c)} fillOpacity="0.35" stroke={String(c)} strokeWidth="0.8" transform={`translate(${Number(x) + (k % 2 ? 2 : -2) * Number(d)} ${y + i * 2}) rotate(${k % 2 ? 30 : 150})`} />
            ))}
          </g>
        ))}
      </g>
    ),
  },
  holoqualle: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 0 V 18" stroke="#5a5570" strokeWidth="1.2" />
        <g className="hover">
          <ellipse cx="30" cy="40" rx="24" ry="22" fill={C} opacity="0.08" />
          <path d="M14 40 q 0 -20 16 -20 q 16 0 16 20 q -4 3 -8 0 q -4 3 -8 0 q -4 3 -8 0 q -4 3 -8 0 Z" fill={C} fillOpacity="0.25" stroke={C} strokeWidth="1.4" className="neon-tube" />
          <ellipse cx="25" cy="30" rx="4" ry="2.4" fill="#fff" opacity="0.5" />
          {[18, 24, 30, 36, 42].map((x, i) => (
            <path key={x} d={`M${x} 42 q ${i % 2 ? 4 : -4} 12 0 22 q ${i % 2 ? -4 : 4} 10 0 ${18 + (i % 3) * 4}`} stroke={i % 2 ? P : C} strokeWidth="1.2" fill="none" className="neon-tube" />
          ))}
        </g>
      </g>
    ),
  },
  neonkatze: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <path d="M30 6 V 14" stroke="#555" strokeWidth="1.2" />
        <rect x="4" y="14" width="52" height="64" rx="4" fill="#15121f" />
        <g fill="none" strokeWidth="2.2" strokeLinejoin="round" className="neon-tube">
          <path d="M16 66 q -2 -22 6 -30 l -2 -12 l 7 7 q 3 -1 6 0 l 7 -7 l -2 12 q 8 8 6 30 Z" stroke={P} />
          <path d="M44 60 q 10 -2 6 -14" stroke={P} />
          <circle cx="25" cy="40" r="1.8" stroke={Y} />
          <circle cx="35" cy="40" r="1.8" stroke={Y} />
          <path d="M28 46 l 2 2 l 2 -2" stroke={C} />
        </g>
      </g>
    ),
  },
  graffiti: {
    view: '0 0 60 100',
    draw: () => (
      <g>
        <rect x="3" y="12" width="54" height="80" rx="2" fill="#3a3f4a" />
        {[24, 36, 48, 60, 72, 84].map((y) => <path key={y} d={`M3 ${y} H 57`} stroke="#2a2e36" strokeWidth="1" />)}
        <path d="M8 60 C 10 30 24 24 30 40 C 34 24 52 26 52 56" stroke={P} strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M8 60 C 10 30 24 24 30 40 C 34 24 52 26 52 56" stroke={Y} strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M14 76 l 8 -10 l 6 8 l 8 -12 l 10 14" stroke={C} strokeWidth="3.4" fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx="46" cy="26" r="5" fill="#3dff9a" />
        <path d="M44 31 l -1 6 M48 31 l 0 4" stroke="#3dff9a" strokeWidth="1.4" />
      </g>
    ),
  },
  pixelkaktus: {
    view: '0 0 60 70',
    draw: () => (
      <g shapeRendering="crispEdges">
        <rect x="26" y="14" width="8" height="34" fill="#3dff9a" />
        <rect x="18" y="26" width="6" height="12" fill="#3dff9a" /><rect x="18" y="36" width="8" height="4" fill="#3dff9a" />
        <rect x="36" y="20" width="6" height="10" fill="#3dff9a" /><rect x="34" y="28" width="8" height="4" fill="#3dff9a" />
        <rect x="28" y="16" width="2" height="30" fill="#b6ffd8" />
        <rect x="28" y="10" width="4" height="4" fill={P} />
        <rect x="16" y="46" width="28" height="20" fill="#2b2838" />
        <rect x="16" y="46" width="28" height="3" fill={C} />
        <rect x="20" y="54" width="4" height="4" fill={C} opacity="0.6" /><rect x="28" y="54" width="4" height="4" fill={P} opacity="0.6" />
      </g>
    ),
  },
  leuchtpilze: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <ellipse cx="30" cy="44" rx="20" ry="22" fill={C} opacity="0.1" />
        <path d="M16 30 q 0 -12 14 -12 q 14 0 14 12 v 30 q 0 6 -14 6 q -14 0 -14 -6 Z" fill="#cfe9ff" opacity="0.18" stroke="#9cc3e0" strokeWidth="1.2" />
        <rect x="20" y="12" width="20" height="6" rx="2" fill="#3a3548" />
        {[[22, 54, 7, C], [32, 48, 9, P], [40, 56, 5, '#3dff9a']].map(([x, y, r, c], i) => (
          <g key={i}>
            <rect x={Number(x) - 1.4} y={y} width="2.8" height={64 - Number(y)} fill="#e8e0f0" />
            <path d={`M${Number(x) - Number(r)} ${y} q ${r} ${-Number(r) * 1.4} ${Number(r) * 2} 0 Z`} fill={String(c)} className="neon-tube" />
          </g>
        ))}
        <ellipse cx="30" cy="64" rx="13" ry="2.4" fill="#2a2440" />
      </g>
    ),
  },
  ledbonsai: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <path d="M30 50 C 26 42 34 38 28 30 M29 38 C 36 34 40 30 42 24 M28 32 C 22 28 18 26 16 22" stroke="#6a5a7a" strokeWidth="3" fill="none" strokeLinecap="round" />
        {[[16, 20, 8], [42, 22, 9], [28, 22, 10]].map(([x, y, r], i) => (
          <g key={i}>
            <ellipse cx={x} cy={y} rx={Number(r) + 2} ry={Number(r) * 0.6} fill={P} opacity="0.35" />
            {[-6, -2, 2, 6].map((dx) => <circle key={dx} cx={Number(x) + dx} cy={Number(y) + (dx % 4 ? -1 : 1)} r="1.4" fill="#ffd0f0" className="neon-tube" />)}
          </g>
        ))}
        <rect x="12" y="50" width="36" height="10" rx="2" fill="#2b2838" />
        <path d="M14 60 h 32 l -2 6 h -28 Z" fill="#1d1a28" />
        <path d="M12 50 h 36" stroke={C} strokeWidth="1.6" className="neon-tube" />
      </g>
    ),
  },
  arcade: {
    view: '0 0 60 70',
    draw: () => (
      <g>
        <path d="M14 10 h 32 v 56 h -32 Z" fill="#2b2838" />
        <path d="M14 10 h 32 v 8 h -32 Z" fill={P} />
        <path d="M18 13 h 24" stroke="#fff" strokeWidth="1.4" opacity="0.7" />
        <rect x="18" y="22" width="24" height="18" fill="#0d1a2a" />
        <rect x="22" y="30" width="3" height="3" fill={Y} /><rect x="30" y="26" width="3" height="3" fill={C} /><rect x="35" y="34" width="3" height="3" fill={P} />
        <path d="M12 44 h 36 l -2 6 h -32 Z" fill="#3a3548" />
        <circle cx="22" cy="46" r="2.4" fill="#e2384a" /><path d="M22 46 v -4" stroke="#ddd" strokeWidth="1.2" />
        <circle cx="32" cy="47" r="2" fill={Y} /><circle cx="38" cy="47" r="2" fill={C} />
        <rect x="24" y="56" width="12" height="4" rx="1" fill="#111" />
      </g>
    ),
  },
  neonbambus: {
    view: '0 0 100 160',
    draw: () => (
      <g>
        {[[36, 24, '#3dff9a'], [50, 10, C], [64, 30, '#3dff9a']].map(([x, top, c], i) => (
          <g key={i}>
            <rect x={Number(x) - 3.5} y={top} width="7" height={124 - Number(top)} rx="2" fill={String(c)} fillOpacity="0.25" stroke={String(c)} strokeWidth="1.4" className="neon-tube" />
            {Array.from({ length: 5 }, (_, k) => Number(top) + 18 + k * 20).filter((y) => y < 120).map((y) => (
              <path key={y} d={`M${Number(x) - 4} ${y} h 8`} stroke={String(c)} strokeWidth="2" className="neon-tube" />
            ))}
            <HoloLeaf x={Number(x)} y={Number(top) + 18} rot={i % 2 ? -30 : -150} s={0.8} c={String(c)} />
            <HoloLeaf x={Number(x)} y={Number(top) + 58} rot={i % 2 ? -150 : -30} s={0.7} c={String(c)} />
          </g>
        ))}
        <path d="M24 122 h 52 l -4 34 h -44 Z" fill="#2b2838" />
        <path d="M24 122 h 52" stroke={P} strokeWidth="2.4" className="neon-tube" />
        <path d="M30 140 h 40" stroke={C} strokeWidth="1" opacity="0.6" />
      </g>
    ),
  },
  holobaum: {
    view: '0 0 100 160',
    draw: () => (
      <g>
        <ellipse cx="50" cy="152" rx="26" ry="4" fill="#000" opacity="0.25" />
        <path d="M30 136 h 40 l -4 14 h -32 Z" fill="#2b2838" />
        <rect x="26" y="132" width="48" height="6" rx="3" fill="#4a4560" />
        <ellipse cx="50" cy="132" rx="14" ry="2.4" fill={C} className="neon-tube" />
        <path d="M36 132 L 6 20 H 94 L 64 132 Z" fill={C} opacity="0.06" />
        <g className="flicker">
          <path d="M50 132 C 48 100 52 80 50 54" stroke={C} strokeWidth="2.4" fill="none" />
          {[[-150, 1.3, 96], [-30, 1.3, 92], [-160, 1.2, 76], [-20, 1.2, 72], [-140, 1.1, 58], [-40, 1.1, 56], [-90, 1, 50]].map(([a, s, y], i) => (
            <HoloLeaf key={i} x={50} y={Number(y)} rot={Number(a)} s={Number(s) * 1.4} c={i % 3 === 2 ? P : C} />
          ))}
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M14 ${40 + i * 24} H 86`} stroke={C} strokeWidth="0.5" opacity="0.3" />
          ))}
        </g>
      </g>
    ),
  },
  neonpalme: {
    view: '0 0 100 160',
    draw: () => (
      <g>
        <path d="M32 120 L 68 120 L 64 156 L 36 156 Z" fill="#2b2838" />
        <rect x="28" y="116" width="44" height="6" rx="3" fill="#4a4560" />
        <path d="M32 124 H 68" stroke={P} strokeWidth="2" className="neon-tube" />
        <path d="M50 116 C 48 92 52 72 50 50" stroke={Y} strokeWidth="3" fill="none" className="neon-tube" />
        {[-160, -120, -80, -40, 0].map((a, i) => (
          <g key={a} transform={`translate(50 52) rotate(${a})`}>
            <path d="M0 0 Q 22 -12 44 4" stroke={i % 2 ? P : '#39ff88'} strokeWidth="2.6" fill="none" className="neon-tube" />
            {[10, 18, 26, 34].map((x) => (
              <path key={x} d={`M${x} ${-3 + x * 0.08} l 2 ${i % 2 ? 7 : -7}`} stroke={i % 2 ? P : '#39ff88'} strokeWidth="1.4" />
            ))}
          </g>
        ))}
      </g>
    ),
  },
};
