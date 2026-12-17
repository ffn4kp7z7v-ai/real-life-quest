// Blick aus dem Grossstadt-Kiosk: Skyline, Altbau-Haeuser, Tram und Gehweg.
// Himmel und Fensterlichter folgen der Tageszeit.
import type { Phase } from './daytime';

function rnd(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

const SKY: Record<Phase, [string, string, string]> = {
  tag: ['#78b7e0', '#b8dcf0', '#e8f2f6'],
  morgen: ['#7f8fc4', '#f2b6a0', '#ffe2b0'],
  abend: ['#3f3f7a', '#c86a7a', '#ffb27a'],
  nacht: ['#0c1530', '#1d2c55', '#33456e'],
};

const r = rnd(7);
const FAR = Array.from({ length: 14 }, (_, i) => ({ x: i * 23 - 8, w: 18 + r() * 14, h: 50 + r() * 70 }));
const r2 = rnd(19);
const HOUSES = [
  { x: -10, w: 74, h: 128, c: '#e9c9a0', roof: '#9a5a3a' },
  { x: 64, w: 62, h: 146, c: '#b9cbd8', roof: '#5a6878' },
  { x: 126, w: 70, h: 120, c: '#e6b6aa', roof: '#8a4a3a' },
  { x: 196, w: 60, h: 152, c: '#f0e2b8', roof: '#6a5a4a' },
  { x: 256, w: 60, h: 130, c: '#c9d9b8', roof: '#5a6a4a' },
].map((h) => ({ ...h, lit: Array.from({ length: 40 }, () => r2() < 0.55) }));

export function CityView({ phase = 'tag' }: { phase?: Phase }) {
  const sky = SKY[phase];
  const night = phase === 'nacht';
  const dusk = phase === 'abend' || phase === 'morgen';
  const dark = night ? 0.55 : dusk ? 0.25 : 0;
  const ground = 270;
  return (
    <svg className={`beach city phase-${phase}`} viewBox="0 0 300 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="city-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="0.55" stopColor={sky[1]} />
          <stop offset="1" stopColor={sky[2]} />
        </linearGradient>
        <radialGradient id="lamp-glow">
          <stop offset="0" stopColor="#ffe9a8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffe9a8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="300" height="340" fill="url(#city-sky)" />
      {night ? (
        <g>
          <circle cx="230" cy="52" r="14" fill="#f4f1dc" />
          <circle cx="236" cy="48" r="12" fill="#1d2c55" />
          {[[30, 30], [80, 60], [140, 24], [190, 80], [270, 30], [110, 90]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.2" fill="#fff" className="star" />
          ))}
        </g>
      ) : (
        <circle cx={phase === 'abend' ? 220 : phase === 'morgen' ? 70 : 230} cy={dusk ? 150 : 56} r="18" fill={dusk ? '#ffc27a' : '#fff4c4'} opacity="0.95" />
      )}
      {!night && (
        <g className="drift-slow" opacity="0.8">
          <ellipse cx="80" cy="70" rx="26" ry="8" fill="#fff" />
          <ellipse cx="96" cy="64" rx="16" ry="8" fill="#fff" />
        </g>
      )}
      {/* ferne Skyline mit Fernsehturm */}
      <g fill={night ? '#16203a' : dusk ? '#5a5a80' : '#8fa6bb'}>
        {FAR.map((b, i) => (
          <rect key={i} x={b.x} y={ground - 40 - b.h} width={b.w} height={b.h + 40} />
        ))}
        <rect x="186" y="70" width="5" height="160" />
        <circle cx="188.5" cy="112" r="10" />
        <rect x="187.5" y="48" width="2" height="24" />
      </g>
      {night && <circle cx="188.5" cy="48" r="2" fill="#ff4a4a" className="blink" />}
      {/* Altbau-Haeuser */}
      {HOUSES.map((h, i) => {
        const top = ground - h.h;
        const cols = Math.floor((h.w - 8) / 16);
        const rows = Math.floor((h.h - 30) / 24);
        return (
          <g key={i}>
            <rect x={h.x} y={top} width={h.w} height={h.h} fill={h.c} />
            <path d={`M${h.x - 3} ${top} L${h.x + h.w / 2} ${top - 16} L${h.x + h.w + 3} ${top} Z`} fill={h.roof} />
            <rect x={h.x} y={top} width={h.w} height="4" fill="rgba(0,0,0,0.12)" />
            {Array.from({ length: rows }, (_, ry) =>
              Array.from({ length: cols }, (_, cx) => {
                const lit = (night || dusk) && h.lit[(ry * cols + cx) % 40];
                return (
                  <g key={`${ry}-${cx}`}>
                    <rect x={h.x + 7 + cx * 16} y={top + 12 + ry * 24} width="9" height="14" rx="1" fill={lit ? '#ffd970' : night ? '#2a3550' : '#5f7a92'} />
                    <rect x={h.x + 6 + cx * 16} y={top + 26 + ry * 24} width="11" height="2" fill="rgba(255,255,255,0.5)" />
                  </g>
                );
              }),
            )}
          </g>
        );
      })}
      {dark > 0 && <rect width="300" height={ground} fill="#0c1530" opacity={dark * 0.5} />}
      {/* Strasse mit Tram */}
      <rect x="0" y={ground} width="300" height="26" fill={night ? '#30343c' : '#5a5f68'} />
      <path d={`M0 ${ground + 18} H300 M0 ${ground + 22} H300`} stroke="#9aa0a8" strokeWidth="1" />
      <g className="tram">
        <rect x="-150" y={ground - 22} width="120" height="34" rx="6" fill="#f2c230" />
        <rect x="-150" y={ground + 4} width="120" height="6" fill="#c9372b" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={-144 + i * 23} y={ground - 17} width="17" height="13" rx="2" fill={night ? '#ffe9a8' : '#9cc6dc'} />
        ))}
        <path d={`M-90 ${ground - 22} l -8 -14 h 16`} stroke="#333" strokeWidth="1.5" fill="none" />
        <circle cx="-130" cy={ground + 12} r="4" fill="#333" />
        <circle cx="-50" cy={ground + 12} r="4" fill="#333" />
      </g>
      <path d={`M0 ${ground - 36} H300`} stroke="#333" strokeWidth="0.7" opacity="0.6" />
      {/* Gehweg */}
      <rect x="0" y={ground + 26} width="300" height={340 - ground - 26} fill={night ? '#7d7f86' : '#c9c6c0'} />
      <rect x="0" y={ground + 26} width="300" height="4" fill={night ? '#5a5c62' : '#a8a49c'} />
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d={`M${i * 20} ${ground + 30} V340`} stroke="rgba(0,0,0,0.08)" />
      ))}
      <path d={`M0 ${ground + 46} H300`} stroke="rgba(0,0,0,0.08)" />
      {/* Baum im Kuebel */}
      <g>
        <rect x="244" y={ground + 6} width="5" height="36" fill="#6b4a2e" />
        <circle cx="246" cy={ground - 8} r="22" fill={night ? '#24452e' : '#4f8f4a'} className="sway" style={{ transformOrigin: `246px ${ground + 20}px` }} />
        <circle cx="236" cy={ground - 2} r="12" fill={night ? '#2c5236' : '#5fa356'} />
        <rect x="232" y={ground + 36} width="28" height="16" rx="2" fill="#8a8f96" />
      </g>
      {/* Laterne */}
      <g>
        <rect x="38" y={ground - 70} width="4" height="122" fill="#2d3238" />
        <path d={`M40 ${ground - 70} q 0 -10 12 -10`} stroke="#2d3238" strokeWidth="3" fill="none" />
        <path d={`M48 ${ground - 82} h 12 l -2 6 h -8 Z`} fill="#2d3238" />
        {(night || dusk) && <circle cx="54" cy={ground - 72} r="26" fill="url(#lamp-glow)" />}
        <rect x="50" y={ground - 76} width="8" height="3" fill={night || dusk ? '#ffe9a8' : '#ddd'} />
      </g>
    </svg>
  );
}
