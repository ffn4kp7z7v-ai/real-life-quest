// Blick aus dem Hofladen: Huegel, Felder, rote Scheune, Silo, Windrad und Weidezaun.
// Himmel, Licht und Gluehwuermchen folgen der Tageszeit.
import type { Phase } from './daytime';

const SKY: Record<Phase, [string, string, string]> = {
  tag: ['#6fb6e6', '#a9d6f2', '#e6f4f8'],
  morgen: ['#8a9ad0', '#f4bca4', '#ffe6b4'],
  abend: ['#4a447e', '#d27a6e', '#ffbe7a'],
  nacht: ['#0d1a33', '#1e3056', '#2e4466'],
};

export function FarmView({ phase = 'tag' }: { phase?: Phase }) {
  const sky = SKY[phase];
  const night = phase === 'nacht';
  const dusk = phase === 'abend' || phase === 'morgen';
  const shade = (day: string, dim: string, dark: string) => (night ? dark : dusk ? dim : day);
  return (
    <svg className={`beach farm phase-${phase}`} viewBox="0 0 300 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="farm-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="0.6" stopColor={sky[1]} />
          <stop offset="1" stopColor={sky[2]} />
        </linearGradient>
        <radialGradient id="farm-glow">
          <stop offset="0" stopColor="#ffe9a8" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffe9a8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="300" height="340" fill="url(#farm-sky)" />
      {night ? (
        <g>
          <circle cx="60" cy="54" r="13" fill="#f4f1dc" />
          <circle cx="66" cy="50" r="11" fill="#1e3056" />
          {[[120, 30], [170, 60], [210, 24], [260, 70], [30, 100], [240, 40], [150, 90]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.2" fill="#fff" className="star" />
          ))}
        </g>
      ) : (
        <circle cx={phase === 'abend' ? 230 : phase === 'morgen' ? 64 : 236} cy={dusk ? 150 : 58} r="19" fill={dusk ? '#ffc27a' : '#fff4c4'} opacity="0.95" />
      )}
      {!night && (
        <g className="drift-slow" fill="#fff" opacity="0.85">
          <ellipse cx="90" cy="76" rx="26" ry="8" />
          <ellipse cx="106" cy="70" rx="15" ry="8" />
          <ellipse cx="200" cy="104" rx="20" ry="6" opacity="0.8" />
        </g>
      )}
      {/* ferne Huegel */}
      <path d="M0 196 Q 60 150 130 178 T 300 168 V 340 H0 Z" fill={shade('#8fbf6a', '#8a9a6a', '#22382e')} />
      <path d="M0 214 Q 80 184 160 204 T 300 196 V 340 H0 Z" fill={shade('#74aa55', '#7a8c58', '#1d3328')} />
      {/* Baumreihe am Horizont */}
      {[18, 34, 52, 236, 252, 270, 286].map((x, i) => (
        <circle key={x} cx={x} cy={i < 3 ? 178 - i * 2 : 170 + (i % 2) * 3} r={8 + (i % 2) * 2} fill={shade('#4f8a3f', '#5a6a46', '#16281f')} />
      ))}
      {/* Windrad */}
      <g>
        <path d="M268 198 L 271 128 L 274 198 Z" fill={shade('#f2f2f2', '#d8d0d8', '#5a6478')} />
        <g className="spin" style={{ transformOrigin: '271px 128px' }}>
          {[0, 120, 240].map((a) => (
            <path key={a} d="M271 128 l -2 -34 q 2 -3 4 0 Z" fill={shade('#fafafa', '#e6dce6', '#6a748a')} transform={`rotate(${a} 271 128)`} />
          ))}
        </g>
        <circle cx="271" cy="128" r="2.4" fill={shade('#d8d8d8', '#c0b8c0', '#4a5468')} />
      </g>
      {/* Felder in Streifen */}
      <path d="M0 232 Q 150 214 300 228 V 262 H0 Z" fill={shade('#e8c35a', '#d8a85a', '#4a4632')} />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M${i * 28 - 10} 262 L ${i * 26 + 4} 226`} stroke={shade('#d2a83e', '#c08e48', '#3c3a2a')} strokeWidth="2" opacity="0.7" />
      ))}
      <path d="M0 252 Q 150 240 300 250 V 340 H0 Z" fill={shade('#5f9e45', '#6a8048', '#18301f')} />
      {/* Silo und Scheune */}
      <g>
        <rect x="178" y="150" width="26" height="96" fill={shade('#c9ccd0', '#b0a8b0', '#3e4656')} />
        <path d="M178 150 Q 191 130 204 150 Z" fill={shade('#8a9096', '#80788a', '#2e3646')} />
        {[166, 186, 206, 226].map((y) => <path key={y} d={`M178 ${y} H204`} stroke="rgba(0,0,0,0.15)" />)}
        <rect x="96" y="172" width="86" height="74" fill={shade('#c23a2e', '#a8443e', '#4a2226')} />
        <path d="M90 174 L 139 136 L 188 174 Z" fill={shade('#7a2a22', '#6a2a2a', '#2e161a')} />
        <path d="M96 174 L 139 141 L 182 174" stroke="#f6efe2" strokeWidth="3" fill="none" />
        {/* Tor mit weissem X */}
        <rect x="120" y="200" width="38" height="46" fill={shade('#a8302a', '#903a36', '#3e1c20')} stroke="#f6efe2" strokeWidth="3" />
        <path d="M120 200 L 158 246 M158 200 L 120 246" stroke="#f6efe2" strokeWidth="2.6" />
        <rect x="131" y="152" width="16" height="14" fill={night || dusk ? '#ffd970' : '#f6efe2'} stroke="#f6efe2" strokeWidth="2" />
        {night && <circle cx="139" cy="159" r="22" fill="url(#farm-glow)" />}
        <path d="M133 159 h 12 M139 153 v 12" stroke={night || dusk ? '#c9861a' : '#a8302a'} strokeWidth="1.2" />
        {/* Heuballen */}
        <ellipse cx="80" cy="244" rx="12" ry="9" fill={shade('#e2c060', '#d0a860', '#4a4430')} />
        <ellipse cx="80" cy="244" rx="6" ry="5" fill="none" stroke={shade('#c9a240', '#b8904a', '#3a3424')} strokeWidth="1.4" />
        <ellipse cx="62" cy="247" rx="11" ry="8" fill={shade('#d8b450', '#c89c58', '#443e2c')} />
      </g>
      {/* Traktor faehrt uebers Feld */}
      <g className="tram tractor">
        <rect x="-112" y="232" width="34" height="14" rx="2" fill="#3f8a3a" />
        <rect x="-92" y="218" width="16" height="16" rx="2" fill="#3f8a3a" />
        <rect x="-89" y="221" width="10" height="9" fill={night ? '#ffe9a8' : '#bfe0f0'} />
        <rect x="-108" y="226" width="4" height="8" fill="#555" />
        <circle cx="-82" cy="246" r="9" fill="#2b2b2b" />
        <circle cx="-82" cy="246" r="4" fill="#e8c35a" />
        <circle cx="-106" cy="249" r="6" fill="#2b2b2b" />
        <circle cx="-106" cy="249" r="2.6" fill="#e8c35a" />
      </g>
      {night && <rect width="300" height="340" fill="#0d1a33" opacity="0.18" />}
      {/* Weidezaun und Wiese vorne */}
      <rect x="0" y="282" width="300" height="58" fill={shade('#6fae4e', '#768a50', '#1c3424')} />
      {Array.from({ length: 30 }, (_, i) => (
        <path key={i} d={`M${i * 10 + 3} 300 l 2 -7 l 2 7`} stroke={shade('#4f8a3a', '#5a6a40', '#14281a')} strokeWidth="1.2" fill="none" />
      ))}
      <g fill={shade('#f2ead8', '#e0cfc0', '#5a5a64')}>
        <rect x="0" y="262" width="300" height="5" />
        <rect x="0" y="276" width="300" height="5" />
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={i * 38 + 4} y="254" width="7" height="38" rx="1" />
        ))}
      </g>
      {/* Sonnenblumen am Zaun */}
      {[[26, 236], [44, 244], [284, 240]].map(([x, y]) => (
        <g key={x} className="sway" style={{ transformOrigin: `${x}px 300px` }}>
          <path d={`M${x} ${y} V 300`} stroke="#4f8a3a" strokeWidth="2.4" />
          <ellipse cx={x - 5} cy={y + 24} rx="5" ry="2.4" fill="#4f8a3a" transform={`rotate(-30 ${x - 5} ${y + 24})`} />
          {Array.from({ length: 10 }, (_, k) => (
            <ellipse key={k} cx={x} cy={y - 7} rx="2.6" ry="6" fill={night ? '#8a7a3a' : '#f2c230'} transform={`rotate(${k * 36} ${x} ${y})`} />
          ))}
          <circle cx={x} cy={y} r="4.6" fill="#6a3e1a" />
        </g>
      ))}
      {(night || dusk) &&
        [[60, 300], [110, 290], [170, 306], [220, 296], [250, 312]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.8" fill="#fff4a0" className="firefly" style={{ animationDelay: `${i * 0.7}s` }} />
        ))}
    </svg>
  );
}
