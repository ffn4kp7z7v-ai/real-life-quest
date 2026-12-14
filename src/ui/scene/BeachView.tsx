// Blick aus der Strandbar aufs Meer – gezeichnet und leicht animiert.
// Himmel, Meer und Licht folgen der Tageszeit.
import type { Phase } from './daytime';
const LEAF = 'M0 0 C 18 -16 46 -16 66 2 C 46 -6 20 -4 0 0 Z';

function Palm({ x, y, scale = 1, flip = false }: { x: number; y: number; scale?: number; flip?: boolean }) {
  const angles = [-160, -125, -90, -55, -20, 15];
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <path d="M0 150 C -4 95 -10 50 -24 0" fill="none" stroke="#8b5a2b" strokeWidth="9" strokeLinecap="round" />
      <path d="M0 150 C -4 95 -10 50 -24 0" fill="none" stroke="#6b4220" strokeWidth="9" strokeDasharray="2 7" opacity="0.55" />
      <g className="sway" style={{ transformOrigin: '-24px 0px' }}>
        {angles.map((a, i) => (
          <path key={a} d={LEAF} transform={`translate(-24 0) rotate(${a}) scale(${i % 2 ? 1.05 : 0.95})`} fill={i % 2 ? '#2f8f46' : '#3fa556'} />
        ))}
        <circle cx="-26" cy="5" r="4.5" fill="#6b4a22" />
        <circle cx="-19" cy="6" r="4" fill="#7a5628" />
      </g>
    </g>
  );
}

function Plant({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  const leaves = [
    { a: -150, s: 1.25, c: '#1f6b35' },
    { a: -115, s: 1.4, c: '#2b8445' },
    { a: -80, s: 1.3, c: '#1f6b35' },
    { a: -45, s: 1.1, c: '#35a052' },
    { a: -130, s: 0.9, c: '#35a052' },
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      {leaves.map((l, i) => (
        <path key={i} d={LEAF} transform={`rotate(${l.a}) scale(${l.s})`} fill={l.c} />
      ))}
      <circle cx="30" cy="-48" r="6" fill="#e8455a" />
      <circle cx="30" cy="-48" r="2" fill="#ffd35c" />
    </g>
  );
}

interface Look {
  sky: [string, string, string];
  sea: [string, string];
  sand: string;
  wet: string;
  island: string;
  cloud: string;
  cloudOpacity: number;
  shade: number; // Abdunklung der Pflanzen (0–1)
}

const LOOKS: Record<Phase, Look> = {
  tag: {
    sky: ['#7ccbec', '#bfe6f3', '#fde8c4'],
    sea: ['#1f8fb5', '#5fcfd8'],
    sand: '#f3ddb0', wet: '#e6c793', island: '#3c7d55',
    cloud: '#ffffff', cloudOpacity: 0.85, shade: 0,
  },
  morgen: {
    sky: ['#8fb4e0', '#f7c6c0', '#ffd9a0'],
    sea: ['#4f8fb8', '#e8b6a6'],
    sand: '#efd3ae', wet: '#ddb98f', island: '#4c6f62',
    cloud: '#ffe4ea', cloudOpacity: 0.85, shade: 0.12,
  },
  abend: {
    sky: ['#3d3f86', '#e2716a', '#ffb54d'],
    sea: ['#2c4f80', '#e0875e'],
    sand: '#e3b98a', wet: '#cf9e6e', island: '#3b3f5c',
    cloud: '#ffb29a', cloudOpacity: 0.8, shade: 0.3,
  },
  nacht: {
    sky: ['#0b1433', '#1c2b5a', '#33406e'],
    sea: ['#0f2347', '#1d3d66'],
    sand: '#9c9080', wet: '#857a6c', island: '#16243b',
    cloud: '#5a6690', cloudOpacity: 0.5, shade: 0.55,
  },
};

// Feste Sternenpositionen (gleichmäßig zufällig verteilt).
const STARS = Array.from({ length: 46 }, (_, i) => {
  const r = (k: number) => {
    const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return { x: r(1) * 300, y: r(2) * 175, size: 0.5 + r(3) * 1.2, delay: r(4) * 4 };
});

export function BeachView({ phase = 'tag' }: { phase?: Phase }) {
  const look = LOOKS[phase];
  const night = phase === 'nacht';
  const low = phase === 'morgen' || phase === 'abend';
  // Sonne: morgens links tief, mittags oben, abends rechts tief.
  const sun = phase === 'morgen' ? { x: 70, y: 178, r: 18, c: '#ffe7a8' }
    : phase === 'abend' ? { x: 220, y: 180, r: 20, c: '#ffbf5e' }
    : { x: 62, y: 118, r: 15, c: '#fff3b8' };
  return (
    <svg className={`beach phase-${phase}`} viewBox="0 0 300 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={look.sky[0]} />
          <stop offset="0.72" stopColor={look.sky[1]} />
          <stop offset="1" stopColor={look.sky[2]} />
        </linearGradient>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={look.sea[0]} />
          <stop offset="1" stopColor={look.sea[1]} />
        </linearGradient>
        <radialGradient id="sun">
          <stop offset="0" stopColor="#fff6c9" />
          <stop offset="0.5" stopColor={low ? '#ffb36b' : '#ffe08a'} stopOpacity="0.9" />
          <stop offset="1" stopColor={low ? '#ff9a5a' : '#ffe08a'} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="moonglow">
          <stop offset="0" stopColor="#fdf7dc" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fdf7dc" stopOpacity="0" />
        </radialGradient>
        <clipPath id="above-sea"><rect width="300" height="191" /></clipPath>
      </defs>

      <rect width="300" height="200" fill="url(#sky)" />

      {night && (
        <g className="stars" fill="#fff">
          {STARS.map((st, i) => (
            <circle key={i} cx={st.x} cy={st.y} r={st.size} style={{ animationDelay: `${st.delay}s` }} />
          ))}
          <path className="shooting" d="M40 30 l 26 10" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      )}

      {night ? (
        <g>
          <circle cx="250" cy="122" r="30" fill="url(#moonglow)" />
          <circle cx="250" cy="122" r="13" fill="#fdf5d6" />
          <circle cx="256" cy="118" r="12" fill={look.sky[0]} opacity="0.92" />
        </g>
      ) : (
        <g clipPath="url(#above-sea)">
          <circle cx={sun.x} cy={sun.y} r={sun.r * 2.3} fill="url(#sun)" />
          <circle cx={sun.x} cy={sun.y} r={sun.r} fill={sun.c} />
        </g>
      )}

      <g className="drift-slow" fill={look.cloud} opacity={look.cloudOpacity}>
        <ellipse cx="190" cy="48" rx="26" ry="9" />
        <ellipse cx="208" cy="42" rx="16" ry="9" />
        <ellipse cx="40" cy="110" rx="20" ry="6" opacity="0.7" />
      </g>

      {/* Insel am Horizont */}
      <path d="M20 192 Q 45 176 80 186 Q 95 190 104 192 Z" fill={look.island} />
      <path d="M58 182 l -2 -12" stroke={night ? '#0f1a2c' : '#5a3a1c'} strokeWidth="1.5" />
      <path d="M56 170 q -6 -2 -10 2 M56 170 q 6 -3 10 1 M56 170 q -1 -6 -6 -7" stroke={night ? '#0f1a2c' : '#2f6b45'} strokeWidth="1.6" fill="none" />

      {/* Meer */}
      <rect y="190" width="300" height="80" fill="url(#sea)" />
      {(low || night) && (
        <g className="glitter" fill={night ? '#fdf5d6' : '#ffe2a0'} opacity={night ? 0.55 : 0.75}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const cx = night ? 250 : sun.x;
            const w = 6 + i * 5;
            return <rect key={i} x={cx - w / 2 + (i % 2 ? 3 : -3)} y={194 + i * 8} width={w} height="1.6" rx="0.8" style={{ animationDelay: `${i * 0.4}s` }} />;
          })}
        </g>
      )}
      <g className="waves" stroke="#fff" strokeWidth="1.4" fill="none" opacity={night ? 0.25 : 0.55}>
        <path d="M-40 205 q10 -3 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" />
        <path d="M-30 222 q12 -3 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0" opacity="0.7" />
        <path d="M-40 240 q14 -4 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0" opacity="0.6" />
      </g>

      {/* Segelboot (nachts mit Laterne) */}
      <g className="sail">
        <path d="M0 198 h22 l-4 5 h-14 z" fill={night ? '#3a2a1c' : '#7a4b24'} />
        <path d="M11 196 V176 L22 196 Z" fill={night ? '#8d93ad' : '#fff'} />
        <path d="M10 196 V180 L3 196 Z" fill={night ? '#7a8099' : '#f6efe2'} />
        {night && <circle className="lantern" cx="19" cy="195" r="1.8" fill="#ffd36b" />}
      </g>

      {/* Strand */}
      <path d="M0 262 Q 150 248 300 266 L300 340 L0 340 Z" fill={look.sand} />
      <path d="M0 258 Q150 244 300 262 L300 268 Q150 252 0 266 Z" fill={look.wet} />
      <path className="foam" d="M0 258 Q150 244 300 262" stroke="#fff" strokeWidth="2.5" fill="none" opacity={night ? 0.4 : 1} />
      <g fill={look.wet} opacity="0.7">
        <ellipse cx="60" cy="300" rx="14" ry="2" />
        <ellipse cx="220" cy="318" rx="18" ry="2.5" />
      </g>

      <g style={{ filter: look.shade ? `brightness(${1 - look.shade})` : undefined }}>
        <Palm x={282} y={265} scale={0.95} />
        <Palm x={16} y={250} scale={0.6} flip />
        <Plant x={8} y={340} />
        <Plant x={292} y={340} flip />
      </g>

      {night && (
        <g className="fireflies" fill="#fff3a0">
          <circle cx="40" cy="286" r="1.6" />
          <circle cx="262" cy="276" r="1.4" style={{ animationDelay: '1.3s' }} />
          <circle cx="250" cy="306" r="1.2" style={{ animationDelay: '2.4s' }} />
        </g>
      )}
    </svg>
  );
}
