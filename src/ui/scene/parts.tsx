// Gemeinsame Bausteine fuer gezeichnete Figuren (viewBox 0 0 100 150, Fuesse bei y≈148).
import type { ReactNode } from 'react';

export const INK = '#2a1d14';

export function Eyes({ y, dx = 8, r = 4.2, x = 50, lid }: { y: number; dx?: number; r?: number; x?: number; lid?: string }) {
  return (
    <g>
      {[x - dx, x + dx].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={y} r={r} fill="#fff" />
          <circle cx={cx + 0.4} cy={y + 0.6} r={r * 0.58} fill={INK} />
          <circle cx={cx + 1.4} cy={y - 0.6} r={r * 0.2} fill="#fff" />
          {lid && <path d={`M${cx - r} ${y - 0.5} a${r} ${r} 0 0 1 ${2 * r} 0 Z`} fill={lid} />}
        </g>
      ))}
    </g>
  );
}

/** Zweibeiner: Beine, Rumpf mit Bauch, Arme. Kopf kommt einzeln. */
export function Biped({
  fur, belly, shade, legW = 11, bodyRx = 23, bodyRy = 29, bodyY = 98, armLen = 30, hands, feet, pattern, shoulders = 0,
}: {
  fur: string; belly?: string; shade: string; legW?: number; bodyRx?: number; bodyRy?: number; bodyY?: number;
  armLen?: number; hands?: string; feet?: string; pattern?: ReactNode; shoulders?: number;
}) {
  const top = bodyY - bodyRy + 10;
  return (
    <g>
      {/* Beine */}
      <rect x={50 - 4 - legW} y={bodyY + 6} width={legW} height={148 - bodyY - 10} rx={legW / 2} fill={shade} />
      <rect x={54} y={bodyY + 6} width={legW} height={148 - bodyY - 10} rx={legW / 2} fill={shade} />
      <ellipse cx={50 - 4 - legW / 2 - 1} cy={146} rx={legW * 0.75} ry={3.6} fill={feet ?? shade} />
      <ellipse cx={54 + legW / 2 + 1} cy={146} rx={legW * 0.75} ry={3.6} fill={feet ?? shade} />
      {/* Hals */}
      <ellipse cx="50" cy={bodyY - bodyRy + 2} rx="12" ry="10" fill={fur} />
      {/* Rumpf */}
      <ellipse cx="50" cy={bodyY} rx={bodyRx + shoulders * 0.3} ry={bodyRy} fill={fur} />
      {belly && <ellipse cx="50" cy={bodyY + 4} rx={bodyRx * 0.62} ry={bodyRy * 0.74} fill={belly} />}
      {pattern}
      {/* Arme */}
      <path d={`M${50 - bodyRx + 4 - shoulders} ${top} q ${-9 - shoulders} ${armLen * 0.5} ${-5 - shoulders / 2} ${armLen}`} stroke={fur} strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d={`M${50 + bodyRx - 4 + shoulders} ${top} q ${9 + shoulders} ${armLen * 0.5} ${5 + shoulders / 2} ${armLen}`} stroke={fur} strokeWidth="9" strokeLinecap="round" fill="none" />
      <circle cx={50 - bodyRx - 1 - shoulders * 1.5} cy={top + armLen} r="5" fill={hands ?? shade} />
      <circle cx={50 + bodyRx + 1 + shoulders * 1.5} cy={top + armLen} r="5" fill={hands ?? shade} />
    </g>
  );
}

export function Shadow() {
  return <ellipse cx="50" cy="148" rx="30" ry="3.5" fill="rgba(0,0,0,0.18)" />;
}

