// Selbst gezeichnete Tiere: ganze Figuren, aufrecht stehend, von vorne.
// viewBox 0 0 100 150 – Fuesse bei y≈148, Mitte bei x=50.
import type { ReactNode } from 'react';

type Id =
  | 'affe' | 'papagei' | 'faultier' | 'leopard' | 'frosch' | 'elefant' | 'gorilla'
  | 'schlange' | 'echse' | 'tiger' | 'orang' | 'schmetterling' | 'waschbaer';

const INK = '#2a1d14';

function Eyes({ y, dx = 8, r = 4.2, x = 50, lid }: { y: number; dx?: number; r?: number; x?: number; lid?: string }) {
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
function Biped({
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

function Shadow() {
  return <ellipse cx="50" cy="148" rx="30" ry="3.5" fill="rgba(0,0,0,0.18)" />;
}

const ANIMALS: Record<Id, () => ReactNode> = {
  affe: () => (
    <g>
      <path d="M68 118 q 26 6 20 -22 q -3 -12 -10 -8 q 6 3 4 10 q -2 14 -16 12" fill="none" stroke="#7a4b2a" strokeWidth="5" strokeLinecap="round" />
      <Biped fur="#8a5a33" belly="#e6c49b" shade="#74482a" hands="#e6c49b" feet="#e6c49b" armLen={34} />
      <circle cx="28" cy="46" r="8" fill="#8a5a33" /><circle cx="28" cy="46" r="4.5" fill="#e6c49b" />
      <circle cx="72" cy="46" r="8" fill="#8a5a33" /><circle cx="72" cy="46" r="4.5" fill="#e6c49b" />
      <circle cx="50" cy="44" r="21" fill="#8a5a33" />
      <path d="M33 48 q 0 -14 11 -12 q 6 2 6 6 q 0 -4 6 -6 q 11 -2 11 12 q 0 16 -17 16 q -17 0 -17 -16 Z" fill="#e6c49b" />
      <Eyes y={44} dx={7} r={3.8} />
      <ellipse cx="47" cy="53" rx="1.2" ry="0.9" fill={INK} /><ellipse cx="53" cy="53" rx="1.2" ry="0.9" fill={INK} />
      <path d="M44 57 q 6 4 12 0" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </g>
  ),
  papagei: () => (
    <g>
      <path d="M44 118 l -6 30 l 8 -6 l 4 8 l 4 -8 l 8 6 l -6 -30 Z" fill="#2f6fd0" />
      <path d="M47 120 l -2 26 l 5 -5 l 5 5 l -2 -26 Z" fill="#d93b2b" />
      <path d="M44 126 v18 M56 126 v18" stroke="#e8902a" strokeWidth="3" strokeLinecap="round" />
      <path d="M38 145 h10 M52 145 h10" stroke="#e8902a" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="50" cy="95" rx="20" ry="32" fill="#3fae49" />
      <ellipse cx="50" cy="100" rx="12" ry="22" fill="#8fd36a" />
      <path d="M31 80 q -10 24 2 44 q 8 -16 6 -42 Z" fill="#2c8a3a" />
      <path d="M69 80 q 10 24 -2 44 q -8 -16 -6 -42 Z" fill="#2c8a3a" />
      <path d="M33 112 q -2 8 4 12 M67 112 q 2 8 -4 12" stroke="#2f6fd0" strokeWidth="4" fill="none" />
      <circle cx="50" cy="50" r="20" fill="#e33b2e" />
      <path d="M36 44 q 14 -22 28 0" fill="#ffd13b" opacity="0.9" />
      <path d="M46 52 q 4 -6 10 -2 q 4 10 -6 18 q 2 -8 -4 -10 Z" fill="#f5c542" stroke="#b9861d" strokeWidth="1" />
      <path d="M47 60 q 4 4 8 0" fill="#3a2a18" />
      <circle cx="40" cy="47" r="6" fill="#fff" /><circle cx="40.5" cy="47.5" r="3.2" fill={INK} /><circle cx="41.5" cy="46.5" r="1" fill="#fff" />
      <circle cx="60" cy="47" r="6" fill="#fff" /><circle cx="59.5" cy="47.5" r="3.2" fill={INK} /><circle cx="60.5" cy="46.5" r="1" fill="#fff" />
    </g>
  ),
  faultier: () => (
    <g>
      <Biped fur="#9b8a73" belly="#c2b39b" shade="#86765f" hands="#5b4a38" feet="#5b4a38" armLen={40} bodyRy={31} />
      {/* Krallen */}
      <path d="M22 108 l -3 7 M25 109 l -1 7 M28 108 l 1 7 M78 108 l 3 7 M75 109 l 1 7 M72 108 l -1 7" stroke="#3a2a1c" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="50" cy="46" rx="23" ry="21" fill="#9b8a73" />
      <ellipse cx="50" cy="48" rx="18" ry="15" fill="#efe3cc" />
      <path d="M34 44 q 6 -6 14 2 q -4 6 -10 6 q -5 -2 -4 -8 Z M66 44 q -6 -6 -14 2 q 4 6 10 6 q 5 -2 4 -8 Z" fill="#4a3826" />
      <circle cx="41" cy="46" r="2.4" fill="#111" /><circle cx="59" cy="46" r="2.4" fill="#111" />
      <circle cx="41.7" cy="45.3" r="0.8" fill="#fff" /><circle cx="59.7" cy="45.3" r="0.8" fill="#fff" />
      <ellipse cx="50" cy="53" rx="3.6" ry="2.6" fill="#3a2a1c" />
      <path d="M43 58 q 7 5 14 0" stroke="#3a2a1c" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M30 34 q 20 -12 40 0" stroke="#86765f" strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
  ),
  leopard: () => (
    <g>
      <path d="M66 126 q 24 -2 22 -28 q 0 -8 -6 -8" fill="none" stroke="#e2a943" strokeWidth="6" strokeLinecap="round" />
      <Biped fur="#e8b04a" belly="#f8e7c4" shade="#d39a36" hands="#f2d89a" feet="#f2d89a"
        pattern={<g fill="#6b4416">{[[36, 84], [62, 80], [34, 104], [66, 102], [44, 72], [58, 118], [40, 120]].map(([x, y]) => <g key={x + '-' + y}><circle cx={x} cy={y} r="3.2" fill="none" stroke="#6b4416" strokeWidth="1.6" /><circle cx={x} cy={y} r="1" /></g>)}</g>} />
      <circle cx="32" cy="30" r="7" fill="#e8b04a" /><circle cx="32" cy="30" r="3.5" fill="#f4c9a0" />
      <circle cx="68" cy="30" r="7" fill="#e8b04a" /><circle cx="68" cy="30" r="3.5" fill="#f4c9a0" />
      <circle cx="50" cy="45" r="21" fill="#e8b04a" />
      <g fill="#6b4416">{[[38, 34], [62, 34], [33, 46], [67, 46], [50, 28]].map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="2" />)}</g>
      <ellipse cx="50" cy="54" rx="11" ry="8" fill="#f8e7c4" />
      <Eyes y={43} dx={8} r={3.8} />
      <path d="M46 50 h8 l -4 4 Z" fill="#b5524a" />
      <path d="M50 54 v3 M50 57 q -4 3 -7 0 M50 57 q 4 3 7 0" stroke={INK} strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </g>
  ),
  frosch: () => (
    <g>
      {/* gebeugte Beine mit Schwimmfuessen */}
      <path d="M38 112 q -16 10 -8 30" stroke="#4f9e37" strokeWidth="11" fill="none" strokeLinecap="round" />
      <path d="M62 112 q 16 10 8 30" stroke="#4f9e37" strokeWidth="11" fill="none" strokeLinecap="round" />
      <path d="M18 146 l 6 -6 l 3 6 l 3 -6 l 4 6 Z M66 146 l 4 -6 l 3 6 l 3 -6 l 6 6 Z" fill="#4f9e37" />
      <ellipse cx="50" cy="100" rx="25" ry="26" fill="#6cbf4a" />
      <ellipse cx="50" cy="106" rx="16" ry="17" fill="#e9f0a8" />
      <path d="M28 86 q -10 14 -6 26 M72 86 q 10 14 6 26" stroke="#6cbf4a" strokeWidth="8" fill="none" strokeLinecap="round" />
      <circle cx="22" cy="113" r="4.5" fill="#4f9e37" /><circle cx="78" cy="113" r="4.5" fill="#4f9e37" />
      <ellipse cx="50" cy="60" rx="26" ry="18" fill="#6cbf4a" />
      <circle cx="37" cy="44" r="10" fill="#6cbf4a" /><circle cx="63" cy="44" r="10" fill="#6cbf4a" />
      <Eyes y={44} dx={13} r={6.2} />
      <path d="M32 64 q 18 12 36 0" stroke="#2f6b22" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <circle cx="36" cy="62" r="3" fill="#f29b9b" opacity="0.7" /><circle cx="64" cy="62" r="3" fill="#f29b9b" opacity="0.7" />
      <circle cx="46" cy="55" r="1" fill="#2f6b22" /><circle cx="54" cy="55" r="1" fill="#2f6b22" />
    </g>
  ),
  elefant: () => (
    <g>
      <Biped fur="#9aa3ad" belly="#aab3bc" shade="#87909a" legW={15} bodyRx={27} bodyRy={30} hands="#87909a" feet="#e6e1d6" armLen={28} />
      <ellipse cx="24" cy="48" rx="15" ry="19" fill="#87909a" /><ellipse cx="25" cy="49" rx="10" ry="14" fill="#d9b0b0" />
      <ellipse cx="76" cy="48" rx="15" ry="19" fill="#87909a" /><ellipse cx="75" cy="49" rx="10" ry="14" fill="#d9b0b0" />
      <circle cx="50" cy="46" r="21" fill="#9aa3ad" />
      <path d="M44 54 q 0 14 4 22 q 2 6 6 4 q -3 -4 -2 -10 q 1 -8 0 -16 Z" fill="#9aa3ad" stroke="#87909a" strokeWidth="1" />
      <path d="M44 62 q -6 4 -7 0 M56 62 q 6 4 7 0" stroke="#fff8e8" strokeWidth="3" fill="none" strokeLinecap="round" />
      <Eyes y={43} dx={10} r={3.4} />
      <path d="M46 64 h2 M45 68 h3 M46 72 h3" stroke="#7d868f" strokeWidth="0.9" />
    </g>
  ),
  gorilla: () => (
    <g>
      <Biped fur="#3b3b42" belly="#55555e" shade="#2d2d33" legW={13} bodyRx={27} bodyRy={30} hands="#2d2d33" feet="#2d2d33" armLen={46} shoulders={4} />
      <ellipse cx="50" cy="44" rx="20" ry="21" fill="#3b3b42" />
      <path d="M33 30 q 17 -10 34 0" stroke="#2d2d33" strokeWidth="6" fill="none" strokeLinecap="round" />
      <ellipse cx="50" cy="49" rx="15" ry="13" fill="#6b6b74" />
      <path d="M36 40 h28" stroke="#2d2d33" strokeWidth="4" strokeLinecap="round" />
      <circle cx="43" cy="43" r="2.3" fill="#111" /><circle cx="57" cy="43" r="2.3" fill="#111" />
      <circle cx="43.7" cy="42.4" r="0.7" fill="#fff" /><circle cx="57.7" cy="42.4" r="0.7" fill="#fff" />
      <ellipse cx="47" cy="50" rx="2" ry="1.4" fill="#2d2d33" /><ellipse cx="53" cy="50" rx="2" ry="1.4" fill="#2d2d33" />
      <path d="M43 56 q 7 3 14 0" stroke="#2d2d33" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </g>
  ),
  schlange: () => (
    <g>
      {/* aufgerollter Koerper, Kopf aufrecht */}
      <ellipse cx="50" cy="140" rx="34" ry="9" fill="#5ea83a" />
      <ellipse cx="50" cy="132" rx="28" ry="8" fill="#76c24c" />
      <ellipse cx="50" cy="124" rx="21" ry="7" fill="#5ea83a" />
      <path d="M50 122 q -16 -18 0 -36 q 16 -18 0 -34" stroke="#76c24c" strokeWidth="15" fill="none" strokeLinecap="round" />
      <path d="M50 122 q -16 -18 0 -36 q 16 -18 0 -34" stroke="#d8ef8f" strokeWidth="6" fill="none" strokeLinecap="round" strokeDasharray="3 5" />
      <path d="M40 140 q 6 -4 12 0 M58 132 q 6 -4 10 0 M34 132 q 6 -4 10 0" stroke="#3f7d27" strokeWidth="1.6" fill="none" />
      <ellipse cx="50" cy="44" rx="17" ry="13" fill="#76c24c" />
      <Eyes y={40} dx={8} r={4} />
      <path d="M50 56 v6 l -3 3 M50 62 l 3 3" stroke="#d6453b" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M42 50 q 8 4 16 0" stroke="#3f7d27" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </g>
  ),
  echse: () => (
    <g>
      <path d="M58 128 q 22 10 34 18" stroke="#3f9e7a" strokeWidth="8" fill="none" strokeLinecap="round" />
      <Biped fur="#4cb88f" belly="#c9ecc0" shade="#3f9e7a" legW={9} bodyRx={18} bodyRy={30} hands="#3f9e7a" feet="#3f9e7a" armLen={26}
        pattern={<g fill="#f2c94c">{[[40, 82], [60, 86], [44, 104], [58, 112], [38, 120]].map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="2.4" />)}</g>} />
      <path d="M50 26 q -18 2 -18 20 q 0 14 18 16 q 18 -2 18 -16 q 0 -18 -18 -20 Z" fill="#4cb88f" />
      <path d="M36 54 q 14 8 28 0" stroke="#2f7a5d" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <circle cx="38" cy="40" r="6" fill="#4cb88f" /><circle cx="62" cy="40" r="6" fill="#4cb88f" />
      <Eyes y={40} dx={12} r={4.4} />
      <circle cx="46" cy="48" r="0.9" fill="#2f7a5d" /><circle cx="54" cy="48" r="0.9" fill="#2f7a5d" />
    </g>
  ),
  tiger: () => (
    <g>
      <path d="M66 126 q 24 -2 22 -28 q 0 -8 -6 -8" fill="none" stroke="#e98a2c" strokeWidth="6" strokeLinecap="round" />
      <path d="M78 116 l 5 2 M84 106 l 5 0" stroke={INK} strokeWidth="2" />
      <Biped fur="#f08c2b" belly="#fff3e2" shade="#d9771f" hands="#fff3e2" feet="#fff3e2"
        pattern={<g stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none"><path d="M28 86 q 6 2 8 6 M28 100 q 6 2 8 6 M72 86 q -6 2 -8 6 M72 100 q -6 2 -8 6 M30 114 q 5 2 7 5 M70 114 q -5 2 -7 5" /></g>} />
      <circle cx="32" cy="30" r="7" fill="#f08c2b" /><circle cx="32" cy="30" r="3.5" fill="#fff3e2" />
      <circle cx="68" cy="30" r="7" fill="#f08c2b" /><circle cx="68" cy="30" r="3.5" fill="#fff3e2" />
      <circle cx="50" cy="45" r="21" fill="#f08c2b" />
      <path d="M50 25 v7 M44 27 l 2 6 M56 27 l -2 6 M30 42 h7 M30 48 h6 M70 42 h-7 M70 48 h-6" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="50" cy="54" rx="12" ry="8.5" fill="#fff3e2" />
      <Eyes y={43} dx={8} r={3.8} />
      <path d="M46 50 h8 l -4 4 Z" fill="#c0554a" />
      <path d="M50 54 v3 M50 57 q -4 3 -7 0 M50 57 q 4 3 7 0" stroke={INK} strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </g>
  ),
  orang: () => (
    <g>
      <Biped fur="#c8642a" belly="#d98247" shade="#a85020" legW={11} bodyRx={25} bodyRy={30} hands="#7a4a2e" feet="#7a4a2e" armLen={46} shoulders={3} />
      <path d="M24 74 l -4 12 M28 76 l -3 12 M76 74 l 4 12 M72 76 l 3 12" stroke="#a85020" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="50" cy="46" rx="25" ry="20" fill="#c8642a" />
      <ellipse cx="50" cy="48" rx="20" ry="15" fill="#8a5a3c" />
      <ellipse cx="50" cy="50" rx="13" ry="12" fill="#b98a68" />
      <circle cx="44" cy="44" r="2.4" fill="#111" /><circle cx="56" cy="44" r="2.4" fill="#111" />
      <circle cx="44.7" cy="43.4" r="0.7" fill="#fff" /><circle cx="56.7" cy="43.4" r="0.7" fill="#fff" />
      <ellipse cx="47.5" cy="50" rx="1.3" ry="1" fill="#3a2a1c" /><ellipse cx="52.5" cy="50" rx="1.3" ry="1" fill="#3a2a1c" />
      <path d="M43 56 q 7 4 14 0" stroke="#3a2a1c" strokeWidth="1.7" fill="none" strokeLinecap="round" />
      <path d="M36 28 q 4 -6 8 -2 q 3 -6 8 -1 q 4 -5 8 1" stroke="#c8642a" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  ),
  schmetterling: () => (
    <g>
      <path d="M48 64 q -34 -34 -40 -6 q -4 22 30 28 q -22 6 -18 28 q 6 18 26 -18 Z" fill="#f08a24" stroke="#2a1d14" strokeWidth="2.4" />
      <path d="M52 64 q 34 -34 40 -6 q 4 22 -30 28 q 22 6 18 28 q -6 18 -26 -18 Z" fill="#f08a24" stroke="#2a1d14" strokeWidth="2.4" />
      <g fill="#fff">{[[14, 56], [20, 48], [86, 56], [80, 48], [24, 110], [76, 110]].map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="2" />)}</g>
      <path d="M26 60 q 10 4 18 14 M74 60 q -10 4 -18 14 M34 104 q 6 -8 12 -16 M66 104 q -6 -8 -12 -16" stroke="#2a1d14" strokeWidth="1.6" fill="none" />
      <ellipse cx="50" cy="94" rx="5" ry="30" fill="#2a1d14" />
      <path d="M47 122 l -4 22 M53 122 l 4 22 M46 112 l -8 6 M54 112 l 8 6" stroke="#2a1d14" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="50" cy="56" r="10" fill="#2a1d14" />
      <path d="M46 48 q -6 -14 -12 -16 M54 48 q 6 -14 12 -16" stroke="#2a1d14" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <circle cx="46" cy="55" r="2.6" fill="#fff" /><circle cx="54" cy="55" r="2.6" fill="#fff" />
      <circle cx="46.4" cy="55.4" r="1.3" fill="#111" /><circle cx="54.4" cy="55.4" r="1.3" fill="#111" />
    </g>
  ),
  waschbaer: () => (
    <g>
      <path d="M66 128 q 26 2 24 -26" stroke="#8b8c91" strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M86 110 l 8 2 M88 118 l 8 0 M84 126 l 7 -3" stroke="#3a3a3e" strokeWidth="3.4" strokeLinecap="round" />
      <Biped fur="#8b8c91" belly="#c9c9cc" shade="#6e6f74" hands="#3a3a3e" feet="#3a3a3e" />
      <path d="M30 32 l 4 -14 l 10 10 Z M70 32 l -4 -14 l -10 10 Z" fill="#6e6f74" />
      <circle cx="50" cy="45" r="21" fill="#8b8c91" />
      <path d="M30 46 q 20 -14 40 0 q -6 8 -14 4 q -6 -4 -12 0 q -8 4 -14 -4 Z" fill="#2c2c30" />
      <ellipse cx="50" cy="55" rx="10" ry="7" fill="#eeeef0" />
      <Eyes y={45} dx={9} r={3.4} />
      <ellipse cx="50" cy="52" rx="2.6" ry="1.8" fill="#111" />
      <path d="M46 58 q 4 3 8 0" stroke="#111" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </g>
  ),
};

export function hasAnimal(id: string): id is Id {
  return id in ANIMALS;
}

/** Ausschnitt nur mit dem Kopf: x, y, Kantenlaenge (quadratisch) */
const HEAD: Record<Id, [number, number, number]> = {
  affe: [18, 8, 64],
  papagei: [22, 12, 56],
  faultier: [20, 6, 60],
  leopard: [18, 4, 64],
  frosch: [18, 6, 62],
  elefant: [8, 8, 84],
  gorilla: [20, 4, 60],
  schlange: [24, 22, 52],
  echse: [20, 14, 60],
  tiger: [18, 4, 64],
  orang: [18, 6, 64],
  schmetterling: [6, 20, 88],
  waschbaer: [18, 4, 64],
};

export function Animal({ id, className, head }: { id: string; className?: string; head?: boolean }) {
  const key = (hasAnimal(id) ? id : 'affe') as Id;
  const draw = ANIMALS[key];
  const [x, y, w] = HEAD[key];
  return (
    <svg className={className ?? 'animal'} viewBox={head ? `${x} ${y} ${w} ${w}` : '0 0 100 150'} aria-hidden="true">
      {!head && <Shadow />}
      {draw()}
    </svg>
  );
}
