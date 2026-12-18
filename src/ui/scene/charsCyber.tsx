// Figuren der Neon-Bar (Cyberpunk): Roboter, Androiden und aufgeruestete Tiere.
// viewBox 0 0 100 150, Fuesse bei y≈148, Mitte x=50.
import type { ReactNode } from 'react';
import { Biped, Eyes } from './parts';

export interface CharArt {
  draw: () => ReactNode;
  /** Kopf-Ausschnitt: x, y, Kantenlaenge */
  head: [number, number, number];
}

const C = '#3ef2ff';
const P = '#ff3ec8';
const Y = '#ffe14a';

export const CYBER: Record<string, CharArt> = {
  robo: {
    head: [22, 2, 56],
    draw: () => (
      <g>
        <rect x="36" y="112" width="11" height="34" rx="3" fill="#6b7a8c" />
        <rect x="53" y="112" width="11" height="34" rx="3" fill="#6b7a8c" />
        <rect x="32" y="142" width="18" height="6" rx="2" fill="#3c4654" />
        <rect x="50" y="142" width="18" height="6" rx="2" fill="#3c4654" />
        <path d="M27 74 q -10 14 -8 34" stroke="#6b7a8c" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M73 74 q 10 14 8 34" stroke="#6b7a8c" strokeWidth="7" fill="none" strokeLinecap="round" />
        <circle cx="19" cy="110" r="5.5" fill="#3c4654" />
        <circle cx="81" cy="110" r="5.5" fill="#3c4654" />
        <rect x="26" y="66" width="48" height="50" rx="8" fill="#9aa8b8" />
        <rect x="34" y="76" width="32" height="22" rx="4" fill="#2b3340" />
        <circle cx="42" cy="87" r="3" fill={C} />
        <circle cx="50" cy="87" r="3" fill={P} />
        <circle cx="58" cy="87" r="3" fill={Y} />
        <rect x="36" y="104" width="28" height="4" rx="2" fill="#6b7a8c" />
        <rect x="44" y="58" width="12" height="10" fill="#6b7a8c" />
        <rect x="28" y="22" width="44" height="38" rx="9" fill="#b9c5d3" />
        <rect x="33" y="31" width="34" height="14" rx="7" fill="#1b2230" />
        <rect x="37" y="35" width="9" height="6" rx="3" fill={C} />
        <rect x="54" y="35" width="9" height="6" rx="3" fill={C} />
        <rect x="40" y="50" width="20" height="3" rx="1.5" fill="#56657a" />
        <circle cx="26" cy="41" r="4" fill="#6b7a8c" />
        <circle cx="74" cy="41" r="4" fill="#6b7a8c" />
        <path d="M50 22 V 10" stroke="#56657a" strokeWidth="2.5" />
        <circle cx="50" cy="9" r="4" fill={P} className="blink" />
      </g>
    ),
  },
  android: {
    head: [24, 14, 52],
    draw: () => (
      <g>
        <rect x="38" y="108" width="10" height="38" rx="4" fill="#2a2440" />
        <rect x="52" y="108" width="10" height="38" rx="4" fill="#2a2440" />
        <ellipse cx="42" cy="146" rx="8" ry="3.5" fill="#111" />
        <ellipse cx="58" cy="146" rx="8" ry="3.5" fill="#111" />
        <path d="M31 74 q -8 16 -5 32" stroke="#5b2a86" strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d="M69 74 q 8 16 5 32" stroke="#5b2a86" strokeWidth="9" fill="none" strokeLinecap="round" />
        <circle cx="26" cy="108" r="4.5" fill="#d9dde3" />
        <circle cx="74" cy="108" r="4.5" fill="#d9dde3" />
        <path d="M32 68 L68 68 L72 114 L28 114 Z" fill="#5b2a86" />
        <path d="M40 68 L50 84 L60 68" stroke={C} strokeWidth="2" fill="none" />
        <path d="M50 84 V 112" stroke="#3b1a5a" strokeWidth="1.5" />
        <rect x="28" y="106" width="44" height="5" fill="#16121f" />
        <rect x="45" y="56" width="10" height="14" fill="#d9dde3" />
        <ellipse cx="50" cy="42" rx="16" ry="19" fill="#e3e7ec" />
        <path d="M32 46 C 28 16 72 16 68 46 L 68 56 L 62 56 L 62 32 C 55 27 45 27 38 32 L 38 56 L 32 56 Z" fill="#e03cb0" />
        <rect x="34" y="37" width="32" height="9" rx="4.5" fill={C} opacity="0.92" />
        <rect x="37" y="38.5" width="10" height="2" rx="1" fill="#fff" opacity="0.8" />
        <path d="M45 52 q 5 3 10 0" stroke="#7a6f80" strokeWidth="1.6" fill="none" />
        <path d="M60 48 h 3 v 5 h 3" stroke={C} strokeWidth="0.9" fill="none" />
      </g>
    ),
  },
  cyberkatze: {
    head: [24, 4, 52],
    draw: () => (
      <g>
        <path d="M70 122 C 92 118 94 92 84 82" stroke="#6e6a8a" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M84 82 l 2 -6" stroke={C} strokeWidth="7" strokeLinecap="round" />
        <Biped fur="#6e6a8a" belly="#b9b4d0" shade="#55516e" bodyY={100} hands="#55516e" feet="#55516e"
          pattern={<path d="M40 92 h 6 v 8 h 8 v 8" stroke={C} strokeWidth="1.4" fill="none" opacity="0.8" />} />
        <path d="M33 34 L29 10 L46 25 Z" fill="#6e6a8a" />
        <path d="M67 34 L71 10 L54 25 Z" fill="#6e6a8a" />
        <path d="M34 30 L32 16 L42 25 Z" fill="#e6a3c7" />
        <path d="M66 30 L68 16 L58 25 Z" fill="#8a8aa8" />
        <circle cx="70" cy="14" r="2.6" fill={C} className="blink" />
        <circle cx="50" cy="44" r="20" fill="#6e6a8a" />
        <ellipse cx="50" cy="52" rx="11" ry="8" fill="#b9b4d0" />
        <circle cx="42" cy="41" r="4.5" fill="#9cf06a" />
        <ellipse cx="42" cy="41.5" rx="1.4" ry="3.4" fill="#1c1c1c" />
        <rect x="53" y="35" width="13" height="12" rx="3" fill="#2a2a38" />
        <circle cx="59.5" cy="41" r="4" fill="#ff3b3b" />
        <circle cx="59.5" cy="41" r="1.6" fill="#ffd0d0" />
        <path d="M48 49 h 4 l -2 3 Z" fill="#e889b2" />
        <path d="M50 52 q -3 4 -6 2 M50 52 q 3 4 6 2" stroke="#3a3650" strokeWidth="1.2" fill="none" />
        <path d="M36 50 h -14 M36 54 l -13 3 M64 50 h 14 M64 54 l 13 3" stroke={C} strokeWidth="0.9" />
      </g>
    ),
  },
  drohne: {
    head: [18, 26, 64],
    draw: () => (
      <g className="hover">
        <ellipse cx="50" cy="132" rx="18" ry="5" fill={C} opacity="0.3" />
        <path d="M40 98 L 34 130 L66 130 L60 98 Z" fill={C} opacity="0.12" />
        <path d="M30 50 L 14 36 M70 50 L 86 36" stroke="#4a5566" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="14" cy="34" rx="13" ry="3" fill="#9aa8b8" opacity="0.7" className="rotor" />
        <ellipse cx="86" cy="34" rx="13" ry="3" fill="#9aa8b8" opacity="0.7" className="rotor" />
        <path d="M36 86 l -6 18 l 4 4 M64 86 l 6 18 l -4 4" stroke="#4a5566" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="50" cy="68" r="27" fill="#d0d8e2" />
        <path d="M23 70 a 27 27 0 0 0 54 0 Z" fill="#a9b4c2" />
        <rect x="23" y="66" width="54" height="5" fill="#4a5566" />
        <circle cx="50" cy="58" r="13" fill="#141a24" />
        <circle cx="50" cy="58" r="7" fill={C} />
        <circle cx="52.5" cy="55.5" r="2.4" fill="#fff" />
        <circle cx="40" cy="84" r="2" fill={P} />
        <circle cx="60" cy="84" r="2" fill={Y} />
      </g>
    ),
  },
  mech: {
    head: [18, 50, 64],
    draw: () => (
      <g>
        <rect x="31" y="112" width="15" height="32" rx="4" fill="#4a4f5a" />
        <rect x="54" y="112" width="15" height="32" rx="4" fill="#4a4f5a" />
        <rect x="26" y="140" width="24" height="8" rx="3" fill="#2d3038" />
        <rect x="50" y="140" width="24" height="8" rx="3" fill="#2d3038" />
        <rect x="10" y="74" width="12" height="36" rx="5" fill="#4a4f5a" />
        <rect x="78" y="74" width="12" height="36" rx="5" fill="#4a4f5a" />
        <path d="M10 110 l -2 8 M16 110 v 9 M22 110 l 2 8 M78 110 l -2 8 M84 110 v 9 M90 110 l 2 8" stroke="#2d3038" strokeWidth="3" strokeLinecap="round" />
        <circle cx="16" cy="70" r="11" fill="#d06d12" />
        <circle cx="84" cy="70" r="11" fill="#d06d12" />
        <rect x="20" y="56" width="60" height="60" rx="13" fill="#f08a24" />
        <rect x="31" y="64" width="38" height="28" rx="9" fill="#1d3b4f" />
        <path d="M34 68 q 8 -3 14 0" stroke="#7fd6ff" strokeWidth="2" opacity="0.6" fill="none" />
        <Eyes y={79} dx={8} r={4.2} big />
        <path d="M45 86 q 5 3 10 0" stroke="#7fd6ff" strokeWidth="1.5" fill="none" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${24 + i * 9} 116 l 5 -10 h 5 l -5 10 Z`} fill={i % 2 ? '#1d1d1d' : Y} />
        ))}
        <rect x="24" y="100" width="52" height="6" fill="#1d1d1d" opacity="0.15" />
        <path d="M66 56 V 44" stroke="#4a4f5a" strokeWidth="2.5" />
        <circle cx="66" cy="43" r="3" fill={C} className="blink" />
      </g>
    ),
  },
  hackerfuchs: {
    head: [22, 4, 56],
    draw: () => (
      <g>
        <path d="M70 118 C 96 112 96 84 80 76 C 86 92 80 104 66 108 Z" fill="#e8752a" />
        <path d="M80 76 C 86 82 87 88 86 92 C 82 88 80 82 80 76 Z" fill="#fff" />
        <Biped fur="#2b2d42" belly="#34374f" shade="#1d1e2c" hands="#e8752a" feet="#191a24"
          pattern={<path d="M46 74 v 14 M54 74 v 14" stroke="#39ff88" strokeWidth="1.4" />} />
        <path d="M36 24 L32 6 L46 18 Z" fill="#e8752a" />
        <path d="M64 24 L68 6 L54 18 Z" fill="#e8752a" />
        <path d="M33 10 L32 6 L36 9 Z M67 10 L68 6 L64 9 Z" fill="#2a1d14" />
        <path d="M28 50 C 26 18 74 18 72 50 L 70 62 C 66 44 34 44 30 62 Z" fill="#2b2d42" />
        <path d="M32 44 Q 50 74 68 44 Q 62 28 50 28 Q 38 28 32 44 Z" fill="#e8752a" />
        <path d="M36 50 Q 50 70 64 50 Q 58 58 50 58 Q 42 58 36 50 Z" fill="#fff6ec" />
        <rect x="33" y="37" width="34" height="8" rx="4" fill="#39ff88" opacity="0.88" />
        <rect x="35" y="38.5" width="10" height="2" rx="1" fill="#fff" opacity="0.7" />
        <ellipse cx="50" cy="56" rx="3" ry="2.2" fill="#2a1d14" />
      </g>
    ),
  },
  robohund: {
    head: [24, 14, 52],
    draw: () => (
      <g>
        <path d="M68 118 L 82 104" stroke="#7b8394" strokeWidth="3" />
        <circle cx="83" cy="103" r="3" fill={C} className="blink" />
        <Biped fur="#c7ccd6" belly="#8d95a5" shade="#7b8394" hands="#5c6372" feet="#5c6372"
          pattern={<g><circle cx="50" cy="96" r="5" fill="#2b3340" /><circle cx="50" cy="96" r="2.4" fill={C} /></g>} />
        <rect x="38" y="62" width="24" height="5" rx="2.5" fill={P} />
        <path d="M33 34 C 22 38 20 56 26 64 L 34 50 Z" fill="#7b8394" />
        <path d="M67 34 C 78 38 80 56 74 64 L 66 50 Z" fill="#7b8394" />
        <ellipse cx="50" cy="42" rx="18" ry="16" fill="#d6dbe3" />
        <ellipse cx="50" cy="53" rx="11" ry="8" fill="#b8bfcb" />
        <rect x="45" y="47" width="10" height="6" rx="2.5" fill="#1d222c" />
        <rect x="38" y="36" width="8" height="5" rx="1.5" fill={C} />
        <rect x="54" y="36" width="8" height="5" rx="1.5" fill={C} />
        <path d="M46 57 q 4 3 8 0" stroke="#5c6372" strokeWidth="1.4" fill="none" />
        <path d="M40 30 h 20" stroke="#aab1bd" strokeWidth="1.2" />
      </g>
    ),
  },
  okto: {
    head: [18, 24, 64],
    draw: () => (
      <g>
        {[-30, -18, -6, 6, 18, 30].map((dx, i) => (
          <g key={i}>
            <path d={`M${50 + dx * 0.6} 88 C ${50 + dx * 1.1} 110 ${50 + dx * 1.6} 126 ${50 + dx * 1.3 + (i % 2 ? 6 : -6)} 146`} stroke="#6d3cb4" strokeWidth="8" fill="none" strokeLinecap="round" />
            <circle cx={50 + dx * 1.15} cy={116} r="1.8" fill={C} />
          </g>
        ))}
        <ellipse cx="50" cy="70" rx="28" ry="24" fill="#8a4fd6" />
        <ellipse cx="50" cy="54" rx="22" ry="18" fill="#bff4ff" opacity="0.4" />
        <path d="M36 46 q 6 -8 14 -8" stroke="#fff" strokeWidth="2.4" opacity="0.7" fill="none" />
        <path d="M42 54 q 8 -6 16 0 q -8 6 -16 0" fill={P} opacity="0.55" className="blink" />
        <Eyes y={72} dx={9} r={5} big />
        <path d="M45 82 q 5 4 10 0" stroke="#3b1a6a" strokeWidth="1.8" fill="none" />
        <rect x="24" y="86" width="52" height="4" rx="2" fill="#3b1a6a" opacity="0.5" />
      </g>
    ),
  },
  eule: {
    head: [20, 16, 60],
    draw: () => (
      <g>
        <path d="M40 144 l -4 4 M40 144 l 0 5 M40 144 l 4 4 M60 144 l -4 4 M60 144 l 0 5 M60 144 l 4 4" stroke="#ff9d2e" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M23 80 C 12 100 16 126 28 134 L 34 96 Z" fill="#2a2358" />
        <path d="M77 80 C 88 100 84 126 72 134 L 66 96 Z" fill="#2a2358" />
        <path d="M28 128 l 6 -6 M24 118 l 7 -5" stroke={C} strokeWidth="1.4" />
        <path d="M72 128 l -6 -6 M76 118 l -7 -5" stroke={C} strokeWidth="1.4" />
        <ellipse cx="50" cy="92" rx="27" ry="50" fill="#3a3170" />
        <ellipse cx="50" cy="104" rx="17" ry="30" fill="#5a4aa8" />
        <path d="M42 96 v 8 h 8 v 8 M58 100 v 10 h -6" stroke={C} strokeWidth="1.2" fill="none" opacity="0.8" />
        <path d="M30 30 L 34 14 L 42 28 Z M70 30 L 66 14 L 58 28 Z" fill="#3a3170" />
        <circle cx="38" cy="50" r="13" fill="#e8e4ff" />
        <circle cx="62" cy="50" r="13" fill="#e8e4ff" />
        <circle cx="38" cy="50" r="7.5" fill="#ffcc33" />
        <circle cx="62" cy="50" r="7.5" fill="#ffcc33" />
        <circle cx="38" cy="51" r="4" fill="#1b1b1b" />
        <circle cx="62" cy="51" r="4" fill="#1b1b1b" />
        <circle cx="39.5" cy="49" r="1.4" fill="#fff" />
        <circle cx="63.5" cy="49" r="1.4" fill="#fff" />
        <path d="M46 58 L54 58 L50 68 Z" fill="#ff9d2e" />
      </g>
    ),
  },
  muellbot: {
    head: [20, 38, 60],
    draw: () => (
      <g>
        <rect x="22" y="130" width="56" height="16" rx="8" fill="#2d2d2d" />
        {[30, 42, 54, 66].map((x) => (
          <circle key={x} cx={x + 2} cy="138" r="4.5" fill="#555" />
        ))}
        <path d="M70 84 L 86 96 L 84 112" stroke="#4a5566" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M80 114 l 4 -4 l 4 4 M84 110 v 8" stroke="#4a5566" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M30 62 L70 62 L67 130 L33 130 Z" fill="#3f8f5a" />
        <path d="M38 66 V 126 M50 66 V 126 M62 66 V 126" stroke="#2f6e45" strokeWidth="1.6" />
        <rect x="36" y="70" width="28" height="16" rx="5" fill="#111" />
        <path d="M41 80 l 4 -4 l 4 4 M51 80 l 4 -4 l 4 4" stroke={C} strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M44 104 l 6 -10 l 6 10 Z" fill="none" stroke="#d6f5e0" strokeWidth="2" />
        <rect x="25" y="50" width="50" height="13" rx="4" fill="#2f6e45" />
        <rect x="42" y="44" width="16" height="7" rx="3" fill="#2f6e45" />
        <circle cx="50" cy="42" r="2.4" fill={Y} className="blink" />
      </g>
    ),
  },
};
