// Blick aus der Strandbar aufs Meer – gezeichnet und leicht animiert.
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

export function BeachView() {
  return (
    <svg className="beach" viewBox="0 0 300 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7ccbec" />
          <stop offset="0.75" stopColor="#bfe6f3" />
          <stop offset="1" stopColor="#fde8c4" />
        </linearGradient>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1f8fb5" />
          <stop offset="1" stopColor="#5fcfd8" />
        </linearGradient>
        <radialGradient id="sun">
          <stop offset="0" stopColor="#fff6c9" />
          <stop offset="0.5" stopColor="#ffe08a" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffe08a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="300" height="200" fill="url(#sky)" />
      <circle cx="78" cy="62" r="34" fill="url(#sun)" />
      <circle cx="78" cy="62" r="15" fill="#fff3b8" />

      <g className="drift-slow" fill="#fff" opacity="0.85">
        <ellipse cx="190" cy="48" rx="26" ry="9" />
        <ellipse cx="208" cy="42" rx="16" ry="9" />
        <ellipse cx="40" cy="110" rx="20" ry="6" opacity="0.7" />
      </g>

      {/* Insel am Horizont */}
      <path d="M20 192 Q 45 176 80 186 Q 95 190 104 192 Z" fill="#3c7d55" />
      <path d="M58 182 l -2 -12" stroke="#5a3a1c" strokeWidth="1.5" />
      <path d="M56 170 q -6 -2 -10 2 M56 170 q 6 -3 10 1 M56 170 q -1 -6 -6 -7" stroke="#2f6b45" strokeWidth="1.6" fill="none" />

      {/* Meer */}
      <rect y="190" width="300" height="80" fill="url(#sea)" />
      <g className="waves" stroke="#fff" strokeWidth="1.4" fill="none" opacity="0.55">
        <path d="M-40 205 q10 -3 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" />
        <path d="M-30 222 q12 -3 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0" opacity="0.7" />
        <path d="M-40 240 q14 -4 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0" opacity="0.6" />
      </g>

      {/* Segelboot */}
      <g className="sail">
        <path d="M0 198 h22 l-4 5 h-14 z" fill="#7a4b24" />
        <path d="M11 196 V176 L22 196 Z" fill="#fff" />
        <path d="M10 196 V180 L3 196 Z" fill="#f6efe2" />
      </g>

      {/* Strand */}
      <path d="M0 262 Q 150 248 300 266 L300 340 L0 340 Z" fill="#f3ddb0" />
      <path d="M0 258 Q150 244 300 262 L300 268 Q150 252 0 266 Z" fill="#e6c793" />
      <path className="foam" d="M0 258 Q150 244 300 262" stroke="#fff" strokeWidth="2.5" fill="none" />
      <g fill="#e9cf9c">
        <ellipse cx="60" cy="300" rx="14" ry="2" />
        <ellipse cx="220" cy="318" rx="18" ry="2.5" />
      </g>

      <Palm x={282} y={265} scale={0.95} />
      <Palm x={16} y={250} scale={0.6} flip />
      <Plant x={8} y={340} />
      <Plant x={292} y={340} flip />
    </svg>
  );
}
