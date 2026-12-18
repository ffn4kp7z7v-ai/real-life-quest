// Figuren des Hofladens (Bauernhof): Hoftiere im Bilderbuch-Stil, ein bisschen angezogen.
// viewBox 0 0 100 150, Fuesse bei y≈148, Mitte x=50.
import { Biped, Eyes, INK } from './parts';
import type { CharArt } from './charsCyber';

/** Halstuch mit Knoten */
function Scarf({ c, y = 66, dot }: { c: string; y?: number; dot?: string }) {
  return (
    <g>
      <path d={`M33 ${y} q 17 8 34 0 l -2 6 q -15 7 -30 0 Z`} fill={c} />
      <path d={`M46 ${y + 5} l 4 14 l 6 -13 Z`} fill={c} />
      {dot && [[40, y + 3], [50, y + 6], [60, y + 3], [51, y + 13]].map(([x, yy]) => <circle key={`${x}-${yy}`} cx={x} cy={yy} r="1.2" fill={dot} />)}
    </g>
  );
}

/** Latzhose ueber dem Bauch */
function Overalls({ c, y = 88 }: { c: string; y?: number }) {
  return (
    <g>
      <path d={`M31 ${y + 8} Q 50 ${y + 14} 69 ${y + 8} L 70 ${y + 26} Q 50 ${y + 44} 30 ${y + 26} Z`} fill={c} />
      <rect x="40" y={y - 6} width="20" height="16" rx="2" fill={c} />
      <path d={`M40 ${y - 4} L 34 ${y - 22} M60 ${y - 4} L 66 ${y - 22}`} stroke={c} strokeWidth="4" strokeLinecap="round" />
      <circle cx="41" cy={y - 2} r="1.6" fill="#e8c35a" />
      <circle cx="59" cy={y - 2} r="1.6" fill="#e8c35a" />
      <rect x="45" y={y} width="10" height="7" rx="1" fill="none" stroke={INK} strokeOpacity="0.4" strokeWidth="0.8" />
    </g>
  );
}

/** Strohhut */
function StrawHat({ y = 26, flower }: { y?: number; flower?: string }) {
  return (
    <g>
      <ellipse cx="50" cy={y + 6} rx="30" ry="7" fill="#e8c76a" />
      <path d={`M34 ${y + 6} Q 36 ${y - 12} 50 ${y - 12} Q 64 ${y - 12} 66 ${y + 6} Z`} fill="#f0d27e" />
      <path d={`M35 ${y + 1} Q 50 ${y + 5} 65 ${y + 1} L 65.5 ${y + 5} Q 50 ${y + 9} 34.5 ${y + 5} Z`} fill="#c8463a" />
      <path d={`M24 ${y + 6} q 26 6 52 0`} stroke="#c9a24a" strokeWidth="0.8" fill="none" />
      {flower && (
        <g>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={60 + Math.cos((a * Math.PI) / 180) * 2.6} cy={y + 2 + Math.sin((a * Math.PI) / 180) * 2.6} r="2" fill={flower} />
          ))}
          <circle cx="60" cy={y + 2} r="1.5" fill="#f5c542" />
        </g>
      )}
    </g>
  );
}

export const FARM: Record<string, CharArt> = {
  kuh: {
    head: [16, 14, 68],
    draw: () => (
      <g>
        <path d="M66 124 q 18 2 16 20" stroke="#efe9de" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M80 142 l 4 6 l -6 -1 Z" fill="#3a3030" />
        <Biped
          fur="#f3eee4" belly="#fbf8f2" shade="#d8d0c2" hands="#4a3c36" feet="#4a3c36"
          pattern={
            <g fill="#3a3030">
              <path d="M30 86 q 8 -6 12 2 q 2 10 -8 12 q -6 -2 -4 -14 Z" />
              <path d="M62 104 q 10 -4 10 6 q -2 10 -10 8 q -4 -6 0 -14 Z" />
              <path d="M54 80 q 6 -2 8 3 q -2 5 -8 3 Z" />
            </g>
          }
        />
        <ellipse cx="50" cy="104" rx="8" ry="5" fill="#f2b7b0" opacity="0.8" />
        {/* Glocke am Halsband */}
        <path d="M34 66 q 16 7 32 0" stroke="#8a5a2e" strokeWidth="3.4" fill="none" />
        <path d="M45 70 q 5 -3 10 0 l 2 10 h -14 Z" fill="#e8b23a" />
        <circle cx="50" cy="81" r="1.8" fill="#8a6420" />
        {/* Hoerner und Ohren */}
        <path d="M34 30 q -12 -6 -10 -18 q 6 8 14 10 Z" fill="#efe2c0" />
        <path d="M66 30 q 12 -6 10 -18 q -6 8 -14 10 Z" fill="#efe2c0" />
        <ellipse cx="24" cy="40" rx="11" ry="5.5" transform="rotate(-18 24 40)" fill="#f3eee4" />
        <ellipse cx="25" cy="40" rx="6" ry="2.6" transform="rotate(-18 25 40)" fill="#f2b7b0" />
        <ellipse cx="76" cy="40" rx="11" ry="5.5" transform="rotate(18 76 40)" fill="#f3eee4" />
        <ellipse cx="75" cy="40" rx="6" ry="2.6" transform="rotate(18 75 40)" fill="#f2b7b0" />
        <ellipse cx="50" cy="42" rx="21" ry="21" fill="#f3eee4" />
        <path d="M56 24 q 12 2 14 14 q -6 6 -12 2 q -6 -6 -2 -16 Z" fill="#3a3030" />
        <path d="M44 22 q 6 -4 10 0 q -4 5 -10 0 Z" fill="#3a3030" />
        <Eyes y={42} dx={9} r={3.8} />
        <ellipse cx="50" cy="56" rx="15" ry="10" fill="#f2b7b0" />
        <ellipse cx="44.5" cy="56" rx="2.2" ry="2.8" fill="#9a5a58" />
        <ellipse cx="55.5" cy="56" rx="2.2" ry="2.8" fill="#9a5a58" />
        <path d="M45 62.5 q 5 1.6 10 0" stroke="#9a5a58" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      </g>
    ),
  },
  schwein: {
    head: [20, 12, 60],
    draw: () => (
      <g>
        <path d="M70 118 q 10 -2 10 6 q 0 6 -5 4 q -3 -2 0 -5" stroke="#e8949e" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <Biped fur="#f4adb5" belly="#f9cdd2" shade="#e3949e" hands="#e3949e" feet="#9a6a5a" bodyRx={25} />
        <Overalls c="#4f78b0" />
        <path d="M30 28 L 26 12 L 42 22 Z" fill="#f4adb5" />
        <path d="M70 28 L 74 12 L 58 22 Z" fill="#f4adb5" />
        <path d="M30 26 L 28 16 L 38 22 Z M70 26 L 72 16 L 62 22 Z" fill="#e8949e" />
        <circle cx="50" cy="44" r="22" fill="#f4adb5" />
        <Eyes y={40} dx={9} r={3.6} />
        <ellipse cx="50" cy="53" rx="10" ry="7.4" fill="#ec95a0" />
        <ellipse cx="46.4" cy="53" rx="1.8" ry="2.6" fill="#a2505e" />
        <ellipse cx="53.6" cy="53" rx="1.8" ry="2.6" fill="#a2505e" />
        <path d="M44 62 q 6 2 12 0" stroke={INK} strokeWidth="1.4" fill="none" strokeLinecap="round" />
      </g>
    ),
  },
  schaf: {
    head: [20, 10, 60],
    draw: () => (
      <g>
        <rect x="38" y="112" width="8" height="34" rx="4" fill="#3e3836" />
        <rect x="54" y="112" width="8" height="34" rx="4" fill="#3e3836" />
        <ellipse cx="42" cy="146" rx="6" ry="3" fill="#2a2422" />
        <ellipse cx="58" cy="146" rx="6" ry="3" fill="#2a2422" />
        {/* Wolle */}
        {Array.from({ length: 22 }, (_, i) => {
          const a = (i / 22) * Math.PI * 2;
          return <circle key={i} cx={50 + Math.cos(a) * 24} cy={96 + Math.sin(a) * 26} r="9" fill="#f6f2ea" />;
        })}
        <ellipse cx="50" cy="96" rx="25" ry="27" fill="#fbf8f2" />
        {[[42, 88], [58, 92], [48, 106], [36, 102], [62, 108]].map(([x, y]) => (
          <path key={`${x}-${y}`} d={`M${x - 4} ${y} q 4 -5 8 0`} stroke="#d8d0c2" strokeWidth="1.2" fill="none" />
        ))}
        <circle cx="22" cy="104" r="6" fill="#3e3836" />
        <circle cx="78" cy="104" r="6" fill="#3e3836" />
        {/* Kopf */}
        <ellipse cx="26" cy="44" rx="10" ry="5" transform="rotate(-20 26 44)" fill="#3e3836" />
        <ellipse cx="74" cy="44" rx="10" ry="5" transform="rotate(20 74 44)" fill="#3e3836" />
        <ellipse cx="50" cy="48" rx="17" ry="20" fill="#4a4340" />
        {[34, 42, 50, 58, 66].map((x, i) => <circle key={x} cx={x} cy={i % 2 ? 26 : 30} r="7" fill="#f6f2ea" />)}
        <Eyes y={46} dx={7.5} r={3.6} />
        <ellipse cx="50" cy="58" rx="7" ry="5" fill="#5a524e" />
        <path d="M47 57 q 3 2 6 0" stroke="#1b1410" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        <path d="M46 63 q 4 1.6 8 0" stroke="#1b1410" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      </g>
    ),
  },
  huhn: {
    head: [22, 14, 56],
    draw: () => (
      <g>
        <path d="M44 124 V 144 M56 124 V 144" stroke="#e8a23a" strokeWidth="2.8" />
        <path d="M44 144 l -6 3 M44 144 l 0 4 M44 144 l 5 3 M56 144 l -5 3 M56 144 l 0 4 M56 144 l 6 3" stroke="#e8a23a" strokeWidth="2.2" strokeLinecap="round" />
        {/* Schwanzfedern */}
        <path d="M66 96 q 18 -14 16 -30 q -8 10 -18 14 Z" fill="#9a5a2a" />
        <path d="M68 104 q 20 -8 22 -24 q -10 10 -22 12 Z" fill="#7a4420" />
        <ellipse cx="50" cy="98" rx="25" ry="28" fill="#c87a3a" />
        <ellipse cx="50" cy="106" rx="16" ry="18" fill="#e8b47a" />
        {[[38, 84], [62, 86], [46, 118], [56, 120], [30, 100], [70, 102]].map(([x, y]) => (
          <path key={`${x}-${y}`} d={`M${x - 2.4} ${y} l 2.4 2.6 l 2.4 -2.6`} stroke="#9a5a26" strokeWidth="1" fill="none" />
        ))}
        {/* Fluegel */}
        <path d="M26 88 C 18 104 24 118 36 118 C 34 104 34 96 30 86 Z" fill="#a8622e" />
        <path d="M74 88 C 82 104 76 118 64 118 C 66 104 66 96 70 86 Z" fill="#a8622e" />
        <path d="M24 104 l 8 4 M26 112 l 8 2 M76 104 l -8 4 M74 112 l -8 2" stroke="#7a4420" strokeWidth="1.2" />
        {/* Kopf mit Kamm */}
        <path d="M42 30 q 0 -10 6 -6 q 2 -8 7 -2 q 5 -4 5 4 q 4 2 0 6 Z" fill="#d93b2b" />
        <circle cx="50" cy="46" r="16" fill="#c87a3a" />
        <ellipse cx="50" cy="66" rx="13" ry="7" fill="#c87a3a" />
        <Eyes y={44} dx={7} r={3.4} />
        <path d="M45 50 L 55 50 L 50 57 Z" fill="#f2b134" />
        <path d="M45 50 L 55 50" stroke="#b5801a" strokeWidth="0.8" />
        <path d="M48 57 q -2 6 2 8 q 4 -2 2 -8 Z" fill="#d93b2b" />
      </g>
    ),
  },
  ziege: {
    head: [18, 4, 64],
    draw: () => (
      <g>
        <path d="M66 118 q 10 -6 8 -16" stroke="#e7dccb" strokeWidth="5" fill="none" strokeLinecap="round" />
        <Biped fur="#e7dccb" belly="#f6efe4" shade="#cfc2ae" hands="#6a5a4a" feet="#6a5a4a" />
        <Scarf c="#4f9a5a" dot="#fff" />
        {/* Hoerner nach hinten */}
        <path d="M40 28 q -6 -16 -18 -18 q 10 8 12 22 Z" fill="#a89878" />
        <path d="M60 28 q 6 -16 18 -18 q -10 8 -12 22 Z" fill="#a89878" />
        <path d="M30 14 l 3 3 M34 18 l 2 3 M70 14 l -3 3 M66 18 l -2 3" stroke="#7a6a52" strokeWidth="1" />
        <ellipse cx="24" cy="42" rx="12" ry="5" transform="rotate(14 24 42)" fill="#e7dccb" />
        <ellipse cx="76" cy="42" rx="12" ry="5" transform="rotate(-14 76 42)" fill="#e7dccb" />
        <path d="M32 40 Q 32 22 50 22 Q 68 22 68 40 Q 66 62 50 66 Q 34 62 32 40 Z" fill="#e7dccb" />
        <path d="M44 22 q 6 -6 12 0 q -6 4 -12 0 Z" fill="#cfc2ae" />
        <Eyes y={40} dx={8.5} r={3.6} lid="#e7dccb" />
        <ellipse cx="50" cy="56" rx="8" ry="6" fill="#d7c8b2" />
        <ellipse cx="47" cy="55" rx="1.3" ry="1" fill={INK} />
        <ellipse cx="53" cy="55" rx="1.3" ry="1" fill={INK} />
        <path d="M46 60 q 4 1.4 8 0" stroke={INK} strokeWidth="1.3" fill="none" strokeLinecap="round" />
        {/* Bart */}
        <path d="M46 64 q 4 14 4 14 q 0 0 4 -14 Z" fill="#cfc2ae" />
      </g>
    ),
  },
  pferd: {
    head: [16, 0, 68],
    draw: () => (
      <g>
        <path d="M68 112 q 18 6 16 30 q -8 -6 -10 -18" fill="#4a2e1c" />
        <Biped fur="#a8683a" belly="#c48a58" shade="#8a5430" hands="#3a2a20" feet="#3a2a20" armLen={34} />
        <rect x="35" y="138" width="14" height="6" rx="2" fill="#f2ead8" />
        <rect x="51" y="138" width="14" height="6" rx="2" fill="#f2ead8" />
        <Scarf c="#c8463a" dot="#fff" y={70} />
        {/* Ohren und Maehne */}
        <path d="M36 22 L 34 4 L 44 16 Z" fill="#a8683a" />
        <path d="M64 22 L 66 4 L 56 16 Z" fill="#a8683a" />
        <path d="M37 18 L 36 9 L 41 15 Z M63 18 L 64 9 L 59 15 Z" fill="#6a3e22" />
        <path d="M50 22 c -10 0 -20 10 -24 30 c 8 -6 10 -16 16 -24 Z" fill="#4a2e1c" />
        {/* langer Kopf */}
        <path d="M34 34 Q 34 16 50 16 Q 66 16 66 34 L 64 58 Q 62 70 50 70 Q 38 70 36 58 Z" fill="#a8683a" />
        <path d="M44 14 q 4 -8 12 -6 q -2 8 -6 12 q -2 -6 -6 -6 Z" fill="#4a2e1c" />
        <path d="M48 24 q 2 -2 4 0 l -1 22 h -2 Z" fill="#f2ead8" />
        <Eyes y={34} dx={10} r={3.8} />
        <ellipse cx="50" cy="60" rx="13" ry="10" fill="#c48a58" />
        <ellipse cx="45" cy="58" rx="2" ry="2.8" fill="#4a2e1c" />
        <ellipse cx="55" cy="58" rx="2" ry="2.8" fill="#4a2e1c" />
        <path d="M44 65 q 6 2 12 0" stroke={INK} strokeWidth="1.4" fill="none" strokeLinecap="round" />
      </g>
    ),
  },
  ente: {
    head: [22, 10, 56],
    draw: () => (
      <g>
        <path d="M44 124 V 140 M56 124 V 140" stroke="#f08a24" strokeWidth="3" />
        <path d="M36 146 l 8 -6 l 8 6 Z M48 146 l 8 -6 l 8 6 Z" fill="#f08a24" />
        <path d="M68 102 q 14 -4 16 -14 q -4 12 -16 18 Z" fill="#eeeae0" />
        <ellipse cx="50" cy="100" rx="24" ry="27" fill="#fbf8f2" />
        <path d="M26 92 C 20 108 28 120 40 120 C 38 106 36 98 30 90 Z" fill="#eeeae0" />
        <path d="M74 92 C 80 108 72 120 60 120 C 62 106 64 98 70 90 Z" fill="#eeeae0" />
        {/* Kopftuch */}
        <circle cx="50" cy="46" r="17" fill="#fbf8f2" />
        <path d="M32 44 Q 32 24 50 24 Q 68 24 68 44 Q 60 34 50 34 Q 40 34 32 44 Z" fill="#4f78b0" />
        {[[40, 30], [50, 28], [60, 30], [45, 34], [56, 34]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.3" fill="#fff" />)}
        <path d="M33 46 q -4 14 4 20 l 4 -4 Z" fill="#4f78b0" />
        <path d="M67 46 q 4 14 -4 20 l -4 -4 Z" fill="#4f78b0" />
        <ellipse cx="50" cy="66" rx="12" ry="7" fill="#fbf8f2" />
        <Eyes y={44} dx={7} r={3.4} />
        <path d="M40 54 Q 50 50 60 54 Q 60 60 50 61 Q 40 60 40 54 Z" fill="#f2a23a" />
        <path d="M41 56 q 9 2 18 0" stroke="#b5701a" strokeWidth="0.9" fill="none" />
        <circle cx="47" cy="53.4" r="0.8" fill="#8a5010" />
        <circle cx="53" cy="53.4" r="0.8" fill="#8a5010" />
      </g>
    ),
  },
  esel: {
    head: [16, -2, 68],
    draw: () => (
      <g>
        <path d="M68 118 q 12 4 12 18" stroke="#8e8a86" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M78 134 q 2 6 4 8 q -6 0 -6 -6 Z" fill="#3a3432" />
        <Biped fur="#9c9894" belly="#d8d4cf" shade="#86827e" hands="#3a3432" feet="#3a3432" />
        <Scarf c="#e8b23a" y={68} />
        {/* lange Ohren */}
        <ellipse cx="36" cy="14" rx="6" ry="17" transform="rotate(-16 36 14)" fill="#9c9894" />
        <ellipse cx="36" cy="15" rx="3" ry="12" transform="rotate(-16 36 15)" fill="#e8c2ba" />
        <path d="M32 0 l 4 -4 l 2 5 Z" fill="#3a3432" transform="rotate(-16 36 14)" />
        <ellipse cx="64" cy="14" rx="6" ry="17" transform="rotate(16 64 14)" fill="#9c9894" />
        <ellipse cx="64" cy="15" rx="3" ry="12" transform="rotate(16 64 15)" fill="#e8c2ba" />
        <path d="M34 36 Q 34 22 50 22 Q 66 22 66 36 L 64 56 Q 62 68 50 68 Q 38 68 36 56 Z" fill="#9c9894" />
        <path d="M44 22 q 6 -6 12 0 l -6 6 Z" fill="#3a3432" />
        <Eyes y={38} dx={9} r={3.6} />
        <ellipse cx="50" cy="58" rx="13" ry="10" fill="#e8e4de" />
        <ellipse cx="45.5" cy="56" rx="1.7" ry="2.4" fill="#3a3432" />
        <ellipse cx="54.5" cy="56" rx="1.7" ry="2.4" fill="#3a3432" />
        <path d="M44 63 q 6 2 12 0" stroke={INK} strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <StrawHat y={24} flower="#e8455a" />
      </g>
    ),
  },
  hofhund: {
    head: [18, 8, 64],
    draw: () => (
      <g>
        <path d="M68 116 q 18 -6 16 -22" stroke="#b8783a" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M82 96 q 2 -4 2 -6" stroke="#f4ead8" strokeWidth="6" strokeLinecap="round" />
        <Biped fur="#b8783a" belly="#f4ead8" shade="#9a6230" hands="#f4ead8" feet="#f4ead8" />
        <Scarf c="#c8463a" dot="#fff" />
        {/* Schlappohren */}
        <path d="M30 32 Q 18 40 22 62 Q 30 64 34 50 Z" fill="#6a4020" />
        <path d="M70 32 Q 82 40 78 62 Q 70 64 66 50 Z" fill="#6a4020" />
        <circle cx="50" cy="44" r="20" fill="#b8783a" />
        <path d="M50 30 q -10 4 -10 20 q 0 10 10 12 q 10 -2 10 -12 q 0 -16 -10 -20 Z" fill="#f4ead8" />
        <path d="M56 32 q 10 -2 12 10 q -6 4 -10 0 Z" fill="#6a4020" />
        <Eyes y={42} dx={9} r={3.6} />
        <ellipse cx="50" cy="52" rx="4" ry="3" fill={INK} />
        <path d="M50 55 v3 M50 58 q -4 1 -6 -1 M50 58 q 4 1 6 -1" stroke={INK} strokeWidth="1.3" fill="none" strokeLinecap="round" />
        <path d="M48 59 q 2 5 4 0 Z" fill="#e0707a" />
      </g>
    ),
  },
  hahn: {
    head: [22, 6, 58],
    draw: () => (
      <g>
        <path d="M44 124 V 144 M56 124 V 144" stroke="#e8a23a" strokeWidth="3" />
        <path d="M44 144 l -6 3 M44 144 l 0 4 M44 144 l 5 3 M56 144 l -5 3 M56 144 l 0 4 M56 144 l 6 3" stroke="#e8a23a" strokeWidth="2.2" strokeLinecap="round" />
        {/* praechtiger Schwanz */}
        <path d="M64 104 C 74 70 92 66 94 84 C 88 76 80 82 74 100 Z" fill="#2c5a3a" />
        <path d="M66 108 C 82 84 98 90 96 106 C 90 96 80 100 72 112 Z" fill="#1d3a5a" />
        <path d="M64 112 C 80 102 92 110 88 122 C 84 112 76 112 68 118 Z" fill="#2c5a3a" />
        <ellipse cx="50" cy="100" rx="24" ry="27" fill="#b8402e" />
        <ellipse cx="50" cy="108" rx="15" ry="17" fill="#2a2a32" />
        {/* goldener Halskragen */}
        <path d="M32 74 Q 50 92 68 74 L 66 64 Q 50 70 34 64 Z" fill="#e8a23a" />
        {[36, 42, 48, 54, 60, 64].map((x) => <path key={x} d={`M${x} 68 l 1 10`} stroke="#c47a1a" strokeWidth="1.2" />)}
        <path d="M26 90 C 20 106 26 118 38 118 C 36 104 34 96 30 88 Z" fill="#8a2e22" />
        <path d="M74 90 C 80 106 74 118 62 118 C 64 104 66 96 70 88 Z" fill="#8a2e22" />
        {/* Kopf mit grossem Kamm */}
        <path d="M38 32 q -2 -14 6 -10 q 0 -12 8 -6 q 4 -10 9 -2 q 8 -2 4 10 q 6 2 0 8 Z" fill="#e0302a" />
        <circle cx="50" cy="46" r="16" fill="#d8862e" />
        <Eyes y={44} dx={7} r={3.4} />
        <path d="M45 50 L 55 50 L 50 58 Z" fill="#f2c13a" />
        <path d="M47 58 q -3 8 2 10 q 5 -2 2 -10 Z" fill="#e0302a" />
      </g>
    ),
  },
};
