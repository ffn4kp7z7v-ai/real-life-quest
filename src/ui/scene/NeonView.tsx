// Blick aus der Neon-Bar: Megacity mit Leuchtschildern, fliegenden Autos und Regen.
// Tagsueber smogig, abends und nachts leuchtet alles.
import type { Phase } from './daytime';

function rnd(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

const SKY: Record<Phase, [string, string, string]> = {
  tag: ['#5f7384', '#93a0a6', '#c9b896'],
  morgen: ['#2d3a6a', '#8a5a8a', '#f0956a'],
  abend: ['#1a1040', '#6a2470', '#ff6a6a'],
  nacht: ['#07061a', '#231048', '#7a1e78'],
};

const LIGHTS = ['#3ef2ff', '#ff3ec8', '#ffe14a', '#8a7bff'];
const r = rnd(11);
const FAR = Array.from({ length: 12 }, (_, i) => ({ x: i * 26 - 6, w: 20 + r() * 12, h: 110 + r() * 110 }));
const r2 = rnd(23);
const NEAR = [
  { x: -8, w: 62, h: 210 },
  { x: 60, w: 50, h: 170 },
  { x: 182, w: 56, h: 190 },
  { x: 244, w: 64, h: 230 },
].map((b) => ({ ...b, win: Array.from({ length: 60 }, () => ({ on: r2() < 0.5, c: LIGHTS[Math.floor(r2() * 4)] })) }));
const r3 = rnd(5);
const RAIN = Array.from({ length: 40 }, () => ({ x: r3() * 300, y: r3() * 300, d: r3() * 1.2 }));

function Sign({ x, y, text, color }: { x: number; y: number; text: string; color: string }) {
  return (
    <g>
      <rect x={x} y={y} width="18" height={text.length * 15 + 8} rx="3" fill="#120a22" stroke={color} strokeWidth="1.6" />
      {text.split('').map((ch, i) => (
        <text key={i} x={x + 9} y={y + 17 + i * 15} textAnchor="middle" fontSize="13" fontWeight="800" fill={color} className="neon-text">
          {ch}
        </text>
      ))}
    </g>
  );
}

export function NeonView({ phase = 'nacht' }: { phase?: Phase }) {
  const sky = SKY[phase];
  const day = phase === 'tag';
  const wet = phase !== 'tag';
  const ground = 276;
  return (
    <svg className={`beach neon phase-${phase}`} viewBox="0 0 300 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="neon-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="0.6" stopColor={sky[1]} />
          <stop offset="1" stopColor={sky[2]} />
        </linearGradient>
        <linearGradient id="holo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3ef2ff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ff3ec8" stopOpacity="0.85" />
        </linearGradient>
      </defs>
      <rect width="300" height="340" fill="url(#neon-sky)" />
      {phase === 'nacht' && <circle cx="250" cy="44" r="12" fill="#ffd6f2" opacity="0.7" />}
      {/* ferne Tuerme */}
      {FAR.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={ground - b.h} width={b.w} height={b.h} fill={day ? '#56616e' : '#1a1433'} />
          {!day && Array.from({ length: 8 }, (_, k) => (
            <rect key={k} x={b.x + 4 + (k % 2) * 8} y={ground - b.h + 10 + k * 13} width="3" height="2" fill={LIGHTS[(i + k) % 4]} opacity="0.7" />
          ))}
        </g>
      ))}
      {/* fliegende Autos */}
      <g className="sail" style={{ animationDuration: '26s' }}>
        <path d="M-20 64 h 16 l 4 -4 h -6 l -3 -3 h -8 Z" fill="#c9d2dc" />
        <path d="M-40 63 h 20" stroke="#ff3ec8" strokeWidth="1.4" opacity="0.7" />
      </g>
      <g className="sail" style={{ animationDuration: '40s', animationDelay: '-15s' }}>
        <path d="M-20 104 h 18 l 4 -5 h -7 l -3 -3 h -9 Z" fill="#9aa8b8" />
        <path d="M-44 103 h 24" stroke="#3ef2ff" strokeWidth="1.4" opacity="0.7" />
      </g>
      {/* nahe Tuerme mit Fenstern */}
      {NEAR.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={ground - b.h} width={b.w} height={b.h} fill={day ? '#3d4550' : '#120d26'} />
          {Array.from({ length: Math.floor((b.h - 20) / 14) }, (_, ry) =>
            Array.from({ length: Math.floor((b.w - 6) / 10) }, (_, cx) => {
              const w = b.win[(ry * 7 + cx) % 60];
              return w.on ? (
                <rect key={`${ry}-${cx}`} x={b.x + 5 + cx * 10} y={ground - b.h + 10 + ry * 14} width="5" height="7" fill={day ? '#8a96a3' : w.c} opacity={day ? 0.6 : 0.55} />
              ) : null;
            }),
          )}
        </g>
      ))}
      {/* Hologramm-Werbung */}
      <g opacity={day ? 0.55 : 0.9} className="flicker">
        <rect x="118" y="92" width="58" height="40" rx="4" fill="url(#holo)" />
        <circle cx="134" cy="112" r="10" fill="#fff" opacity="0.8" />
        <path d="M150 104 h 20 M150 112 h 16 M150 120 h 20" stroke="#fff" strokeWidth="2.4" opacity="0.85" />
        <path d="M147 132 v 30" stroke="#555" strokeWidth="2" />
      </g>
      <Sign x={40} y={110} text="BAR" color="#ff3ec8" />
      <Sign x={228} y={96} text="24H" color="#3ef2ff" />
      <Sign x={92} y={150} text="TEE" color="#ffe14a" />
      {/* Hochbahn */}
      <rect x="0" y={ground - 54} width="300" height="6" fill={day ? '#4a525c' : '#1d1638'} />
      <path d={`M30 ${ground - 48} V${ground} M150 ${ground - 48} V${ground} M270 ${ground - 48} V${ground}`} stroke={day ? '#4a525c' : '#1d1638'} strokeWidth="6" />
      <path d={`M0 ${ground - 54} H300`} stroke="#3ef2ff" strokeWidth="1" opacity={day ? 0.3 : 0.8} />
      {/* nasse Strasse mit Spiegelungen */}
      <rect x="0" y={ground} width="300" height={340 - ground} fill={day ? '#3a3f47' : '#0d0a1c'} />
      <rect x="0" y={ground} width="300" height="3" fill="#ff3ec8" opacity={day ? 0.3 : 0.75} />
      {wet && (
        <g opacity="0.45">
          <rect x="38" y={ground + 8} width="22" height="34" fill="#ff3ec8" opacity="0.4" />
          <rect x="226" y={ground + 8} width="22" height="30" fill="#3ef2ff" opacity="0.4" />
          <rect x="118" y={ground + 6} width="58" height="22" fill="url(#holo)" opacity="0.35" />
        </g>
      )}
      <path d={`M0 ${ground + 34} H300`} stroke="#ffe14a" strokeWidth="1.5" strokeDasharray="14 12" opacity={day ? 0.5 : 0.35} />
      {/* Regen */}
      {wet && (
        <g className="rain" stroke="#bfe9ff" strokeWidth="0.8" opacity="0.45">
          {RAIN.map((d, i) => (
            <path key={i} d={`M${d.x} ${d.y} l -3 10`} style={{ animationDelay: `-${d.d}s` }} />
          ))}
        </g>
      )}
    </svg>
  );
}
