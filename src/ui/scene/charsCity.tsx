// Figuren des Grossstadt-Kiosks: Stadttiere, ein bisschen angezogen.
// viewBox 0 0 100 150, Fuesse bei y≈148, Mitte x=50.
import { Biped, Eyes } from './parts';
import type { CharArt } from './charsCyber';

export const CITY: Record<string, CharArt> = {
  taube: {
    head: [28, 22, 44],
    draw: () => (
      <g>
        <path d="M44 124 V 144 M56 124 V 144" stroke="#d9787a" strokeWidth="2.6" />
        <path d="M44 144 l -6 3 M44 144 l 0 4 M44 144 l 5 3 M56 144 l -5 3 M56 144 l 0 4 M56 144 l 6 3" stroke="#d9787a" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M38 118 L 50 140 L 62 118 Z" fill="#5f6673" />
        <ellipse cx="50" cy="94" rx="24" ry="32" fill="#8e96a3" />
        <path d="M26 88 C 22 108 30 122 40 124 L 40 92 Z" fill="#737b88" />
        <path d="M74 88 C 78 108 70 122 60 124 L 60 92 Z" fill="#737b88" />
        <path d="M28 104 l 10 2 M29 110 l 10 2 M72 104 l -10 2 M71 110 l -10 2" stroke="#2f333a" strokeWidth="2.4" />
        <ellipse cx="50" cy="74" rx="16" ry="12" fill="#5e9483" />
        <ellipse cx="50" cy="76" rx="12" ry="8" fill="#8a6aa8" opacity="0.55" />
        <circle cx="50" cy="46" r="15" fill="#7d8593" />
        <ellipse cx="50" cy="60" rx="10" ry="6" fill="#7d8593" />
        <circle cx="43" cy="44" r="4.2" fill="#f08a24" />
        <circle cx="57" cy="44" r="4.2" fill="#f08a24" />
        <circle cx="43" cy="44" r="2" fill="#151515" />
        <circle cx="57" cy="44" r="2" fill="#151515" />
        <path d="M46 50 L54 50 L50 58 Z" fill="#3a3a3a" />
        <ellipse cx="50" cy="50" rx="4" ry="1.8" fill="#f2f2f2" />
      </g>
    ),
  },
  fuchs: {
    head: [20, 4, 60],
    draw: () => (
      <g>
        <path d="M68 120 C 96 116 98 86 82 76 C 88 92 82 106 66 110 Z" fill="#e0762b" />
        <path d="M82 76 C 88 82 89 88 88 92 C 84 88 82 82 82 76 Z" fill="#fff3e4" />
        <Biped fur="#e0762b" belly="#fff3e4" shade="#c05f1c" hands="#3a2a20" feet="#3a2a20" />
        <rect x="66" y="98" width="15" height="12" rx="2" fill="#7a3d2a" />
        <path d="M68 98 q 5 -10 11 0" stroke="#7a3d2a" strokeWidth="1.6" fill="none" />
        <rect x="33" y="62" width="34" height="9" rx="4.5" fill="#2f6db5" />
        <path d="M58 68 l 4 18 l 6 -2 l -4 -16 Z" fill="#2f6db5" />
        <path d="M36 66 h 28 M60 74 l 2 8" stroke="#f2c14e" strokeWidth="1.2" />
        <path d="M34 30 L28 6 L46 22 Z" fill="#e0762b" />
        <path d="M66 30 L72 6 L54 22 Z" fill="#e0762b" />
        <path d="M30 12 L28 6 L34 11 Z M70 12 L72 6 L66 11 Z" fill="#2a1d14" />
        <path d="M28 38 Q 50 76 72 38 Q 62 22 50 22 Q 38 22 28 38 Z" fill="#e0762b" />
        <path d="M33 46 Q 50 70 67 46 Q 60 56 50 56 Q 40 56 33 46 Z" fill="#fff3e4" />
        <Eyes y={40} dx={8} r={3.8} />
        <ellipse cx="50" cy="54" rx="3.2" ry="2.4" fill="#2a1d14" />
      </g>
    ),
  },
  ratte: {
    head: [20, 12, 60],
    draw: () => (
      <g>
        <path d="M62 126 C 86 132 92 112 84 104 C 78 98 72 106 78 110" stroke="#e7a3ad" strokeWidth="3" fill="none" strokeLinecap="round" />
        <Biped fur="#9b9aa3" belly="#d7d5dc" shade="#7d7c86" hands="#e7a3ad" feet="#e7a3ad" bodyRx={21} />
        <circle cx="32" cy="30" r="10" fill="#9b9aa3" />
        <circle cx="68" cy="30" r="10" fill="#9b9aa3" />
        <circle cx="32" cy="30" r="6" fill="#e7a3ad" />
        <circle cx="68" cy="30" r="6" fill="#e7a3ad" />
        <ellipse cx="50" cy="44" rx="16" ry="15" fill="#9b9aa3" />
        <ellipse cx="50" cy="55" rx="8" ry="7" fill="#c3c1c9" />
        <circle cx="50" cy="59" r="2.6" fill="#e07a8a" />
        <Eyes y={42} dx={7} r={3.4} />
        <path d="M43 58 h -14 M43 61 l -12 3 M57 58 h 14 M57 61 l 12 3" stroke="#6d6c75" strokeWidth="0.8" />
        <path d="M31 42 C 31 18 69 18 69 42" stroke="#e23b5a" strokeWidth="4" fill="none" />
        <rect x="26" y="38" width="9" height="13" rx="4" fill="#e23b5a" />
        <rect x="65" y="38" width="9" height="13" rx="4" fill="#e23b5a" />
      </g>
    ),
  },
  dackel: {
    head: [22, 10, 56],
    draw: () => (
      <g>
        <path d="M66 112 C 80 110 84 100 86 94" stroke="#8a4b22" strokeWidth="5" fill="none" strokeLinecap="round" />
        <Biped fur="#8a4b22" belly="#b97a48" shade="#6d3a18" bodyY={104} bodyRy={25} legW={10} hands="#6d3a18" feet="#4a2810" />
        <rect x="36" y="74" width="28" height="5" rx="2.5" fill="#c0392b" />
        <circle cx="50" cy="80" r="2.6" fill="#f2c14e" />
        <path d="M36 38 C 26 44 26 66 32 72 C 38 66 40 52 40 44 Z" fill="#5e3214" />
        <path d="M64 38 C 74 44 74 66 68 72 C 62 66 60 52 60 44 Z" fill="#5e3214" />
        <ellipse cx="50" cy="46" rx="15" ry="16" fill="#8a4b22" />
        <ellipse cx="50" cy="59" rx="9" ry="8" fill="#9a5a2e" />
        <ellipse cx="50" cy="56" rx="4.5" ry="3.2" fill="#1d120a" />
        <path d="M46 63 q 4 3 8 0" stroke="#3a2010" strokeWidth="1.3" fill="none" />
        <Eyes y={44} dx={7} r={3.6} />
        <path d="M32 36 Q 50 20 68 36 Z" fill="#5b6b4a" />
        <path d="M30 36 h 44 q -2 4 -8 4 h -34 Z" fill="#4a5a3a" />
      </g>
    ),
  },
  stadtkatze: {
    head: [24, 6, 52],
    draw: () => (
      <g>
        <path d="M32 124 C 12 122 10 96 20 88" stroke="#c9a27a" strokeWidth="6" fill="none" strokeLinecap="round" />
        <Biped fur="#c9a27a" belly="#f3e3cf" shade="#a5805a" hands="#a5805a" feet="#a5805a"
          pattern={<path d="M30 86 l 8 2 M29 96 l 8 1 M70 86 l -8 2 M71 96 l -8 1" stroke="#8f6a45" strokeWidth="2.4" />} />
        <rect x="76" y="96" width="11" height="14" rx="2" fill="#fff" />
        <rect x="76" y="100" width="11" height="5" fill="#8a5a3a" />
        <rect x="75" y="94" width="13" height="3" rx="1.5" fill="#e8e1d6" />
        <path d="M33 34 L30 12 L46 26 Z" fill="#c9a27a" />
        <path d="M67 34 L70 12 L54 26 Z" fill="#c9a27a" />
        <path d="M34 30 L32 17 L42 26 Z M66 30 L68 17 L58 26 Z" fill="#f0b8c8" />
        <circle cx="50" cy="44" r="19" fill="#c9a27a" />
        <path d="M44 27 l 1 7 M50 26 v 8 M56 27 l -1 7" stroke="#8f6a45" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="50" cy="52" rx="10" ry="7.5" fill="#f3e3cf" />
        <Eyes y={42} dx={8} r={4} />
        <path d="M48 49 h 4 l -2 3 Z" fill="#e889b2" />
        <path d="M50 52 q -3 4 -6 2 M50 52 q 3 4 6 2" stroke="#6d5035" strokeWidth="1.2" fill="none" />
        <path d="M36 50 h -13 M36 53 l -12 3 M64 50 h 13 M64 53 l 12 3" stroke="#6d5035" strokeWidth="0.8" />
      </g>
    ),
  },
  eichhoernchen: {
    head: [22, 12, 56],
    draw: () => (
      <g>
        <path d="M58 132 C 104 130 106 64 86 30 C 76 14 56 22 64 40 C 80 62 82 104 60 114 Z" fill="#a8532a" />
        <path d="M70 118 C 94 110 96 70 82 42" stroke="#c9733e" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M86 30 l 4 -6 M80 24 l 2 -7 M92 40 l 6 -3" stroke="#a8532a" strokeWidth="3" strokeLinecap="round" />
        <Biped fur="#a8532a" belly="#f2dcc0" shade="#8a4220" hands="#8a4220" feet="#8a4220" bodyRx={20} />
        <path d="M33 74 l 8 30 M67 74 l -8 30" stroke="#2f6db5" strokeWidth="3" />
        <ellipse cx="37" cy="30" rx="5" ry="7" fill="#a8532a" />
        <ellipse cx="63" cy="30" rx="5" ry="7" fill="#a8532a" />
        <path d="M36 24 l -2 -8 l 4 5 l 1 -6 l 2 7 M64 24 l 2 -8 l -4 5 l -1 -6 l -2 7" stroke="#6e2f12" strokeWidth="1.6" fill="none" />
        <circle cx="50" cy="45" r="16" fill="#a8532a" />
        <ellipse cx="50" cy="53" rx="10" ry="8" fill="#f2dcc0" />
        <circle cx="38" cy="51" r="4" fill="#c9733e" />
        <circle cx="62" cy="51" r="4" fill="#c9733e" />
        <Eyes y={42} dx={7} r={4} />
        <ellipse cx="50" cy="50" rx="2.6" ry="2" fill="#3a2010" />
        <rect x="47.5" y="55" width="5" height="4" rx="1" fill="#fff" stroke="#c9b8a0" strokeWidth="0.5" />
        <ellipse cx="78" cy="100" rx="5" ry="6" fill="#7a4a1e" />
        <path d="M74 96 q 4 -4 8 0" stroke="#4a7a2a" strokeWidth="2" fill="none" />
      </g>
    ),
  },
  igel: {
    head: [16, 36, 68],
    draw: () => {
      // Stacheln rundherum (ausser unten): Dreiecke von der Koerper-Ellipse nach aussen
      const pt = (deg: number, rx: number, ry: number) => {
        const r = (deg * Math.PI) / 180;
        return `${(50 + Math.cos(r) * rx).toFixed(1)} ${(92 + Math.sin(r) * ry).toFixed(1)}`;
      };
      const spikes = Array.from({ length: 28 }, (_, i) => {
        const d = 150 + i * 8.9;
        return `M${pt(d - 5, 30, 38)} L${pt(d, 44, 54)} L${pt(d + 5, 30, 38)} Z`;
      });
      return (
        <g>
          <ellipse cx="42" cy="144" rx="8" ry="4.5" fill="#f2c14e" />
          <ellipse cx="58" cy="144" rx="8" ry="4.5" fill="#f2c14e" />
          <rect x="35" y="130" width="12" height="14" rx="3" fill="#f2c14e" />
          <rect x="53" y="130" width="12" height="14" rx="3" fill="#f2c14e" />
          <ellipse cx="50" cy="94" rx="34" ry="42" fill="#6b4a2e" />
          {spikes.map((d, i) => (
            <path key={i} d={d} fill={i % 2 ? '#4f341f' : '#5e3f26'} />
          ))}
          <ellipse cx="50" cy="98" rx="23" ry="34" fill="#e8d3b0" />
          <path d="M28 98 q -8 10 -4 18 M72 98 q 8 10 4 18" stroke="#c9ae86" strokeWidth="6" strokeLinecap="round" fill="none" />
          <Eyes y={72} dx={8} r={3.8} />
          <path d="M44 80 Q 50 92 56 80 Z" fill="#e8d3b0" />
          <circle cx="50" cy="86" r="3.2" fill="#1d120a" />
          <circle cx="40" cy="82" r="3" fill="#f0a0a0" opacity="0.6" />
          <circle cx="60" cy="82" r="3" fill="#f0a0a0" opacity="0.6" />
        </g>
      );
    },
  },
  mops: {
    head: [24, 8, 52],
    draw: () => (
      <g>
        <Biped fur="#3b3f4a" belly="#ffffff" shade="#2a2d35" hands="#d8c09a" feet="#1d1d1d"
          pattern={<path d="M50 72 l -3 4 l 3 22 l 3 -22 Z" fill="#c0392b" />} />
        <path d="M30 70 L 42 74 L 38 90 Z M70 70 L 58 74 L 62 90 Z" fill="#2a2d35" />
        <path d="M32 34 C 24 34 24 46 28 50 L 36 40 Z M68 34 C 76 34 76 46 72 50 L 64 40 Z" fill="#2a221d" />
        <circle cx="50" cy="44" r="19" fill="#d8c09a" />
        <ellipse cx="50" cy="51" rx="12" ry="10" fill="#3a2e28" />
        <path d="M42 32 q 8 -3 16 0 M44 36 q 6 -2 12 0" stroke="#b39a72" strokeWidth="1.4" fill="none" />
        <circle cx="41" cy="43" r="5.2" fill="#fff" />
        <circle cx="59" cy="43" r="5.2" fill="#fff" />
        <circle cx="41.5" cy="44" r="3.4" fill="#1b1410" />
        <circle cx="59.5" cy="44" r="3.4" fill="#1b1410" />
        <circle cx="42.6" cy="42.8" r="1.1" fill="#fff" />
        <circle cx="60.6" cy="42.8" r="1.1" fill="#fff" />
        <ellipse cx="50" cy="50" rx="4" ry="2.6" fill="#111" />
        <path d="M44 56 q 6 4 12 0" stroke="#111" strokeWidth="1.4" fill="none" />
        <ellipse cx="50" cy="59" rx="2.6" ry="2" fill="#e27a8a" />
      </g>
    ),
  },
  hase: {
    head: [18, 0, 64],
    draw: () => (
      <g>
        <Biped fur="#e9e4dc" belly="#fffaf2" shade="#cfc8bc" hands="#cfc8bc" feet="#cfc8bc" />
        <rect x="14" y="104" width="16" height="18" rx="2" fill="#5b9a5a" />
        <path d="M17 104 q 5 -10 10 0" stroke="#5b9a5a" strokeWidth="1.6" fill="none" />
        <ellipse cx="41" cy="18" rx="6.5" ry="18" fill="#e9e4dc" transform="rotate(-8 41 18)" />
        <ellipse cx="59" cy="18" rx="6.5" ry="18" fill="#e9e4dc" transform="rotate(8 59 18)" />
        <ellipse cx="41" cy="19" rx="3.2" ry="13" fill="#f0b8c8" transform="rotate(-8 41 19)" />
        <ellipse cx="59" cy="19" rx="3.2" ry="13" fill="#f0b8c8" transform="rotate(8 59 19)" />
        <ellipse cx="50" cy="47" rx="16" ry="15" fill="#e9e4dc" />
        <Eyes y={44} dx={7} r={3.8} />
        <path d="M48 52 h 4 l -2 2.5 Z" fill="#e889b2" />
        <path d="M50 54.5 q -3 3 -5 1.5 M50 54.5 q 3 3 5 1.5" stroke="#8a7f70" strokeWidth="1.1" fill="none" />
        <rect x="48" y="56" width="4" height="3.5" rx="0.8" fill="#fff" stroke="#cfc8bc" strokeWidth="0.5" />
        <circle cx="40" cy="52" r="3" fill="#f5b5c0" opacity="0.6" />
        <circle cx="60" cy="52" r="3" fill="#f5b5c0" opacity="0.6" />
      </g>
    ),
  },
  kraehe: {
    head: [26, 22, 48],
    draw: () => (
      <g>
        <path d="M44 124 V 144 M56 124 V 144" stroke="#2a2a33" strokeWidth="2.8" />
        <path d="M44 144 l -6 3 M44 144 l 0 4 M44 144 l 5 3 M56 144 l -5 3 M56 144 l 0 4 M56 144 l 6 3" stroke="#2a2a33" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M40 118 L 50 142 L 60 118 Z" fill="#1d1d24" />
        <path d="M26 86 C 18 108 28 124 40 126 L 40 90 Z" fill="#1d1d24" />
        <path d="M74 86 C 82 108 72 124 60 126 L 60 90 Z" fill="#1d1d24" />
        <ellipse cx="50" cy="94" rx="24" ry="32" fill="#2a2a33" />
        <path d="M32 74 Q 50 66 68 74 L 70 118 Q 50 126 30 118 Z" fill="#ff7a1a" />
        <path d="M31 96 H 69 M31 106 H 69" stroke="#e8e8e8" strokeWidth="3.5" />
        <path d="M46 72 V 118 M54 72 V 118" stroke="#2a2a33" strokeWidth="2" />
        <circle cx="50" cy="46" r="16" fill="#2a2a33" />
        <circle cx="43" cy="43" r="3.8" fill="#fff" />
        <circle cx="57" cy="43" r="3.8" fill="#fff" />
        <circle cx="43.5" cy="43.5" r="2.2" fill="#111" />
        <circle cx="57.5" cy="43.5" r="2.2" fill="#111" />
        <path d="M44 50 L56 50 L50 66 Z" fill="#4a4a52" />
      </g>
    ),
  },
};
