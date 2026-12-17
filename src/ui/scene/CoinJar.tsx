// Trinkgeld-Glas: Muenzen liegen im Glas, ein Notizzettel sagt wie viele.

/** Fuellhoehe 0..1 – waechst anfangs schnell, spaeter langsam */
function fill(coins: number): number {
  if (coins <= 0) return 0;
  return Math.min(1, Math.log10(coins + 1) / 3);
}

// Feste Muenzpositionen von unten nach oben
const COINS = Array.from({ length: 22 }, (_, i) => {
  const row = Math.floor(i / 4);
  const col = i % 4;
  return { x: 15 + col * 8 + (row % 2) * 4, y: 50 - row * 5, tilt: ((i * 37) % 30) - 15 };
});

export function CoinJar({ coins }: { coins: number }) {
  const level = fill(coins);
  const shown = coins > 0 ? Math.max(2, Math.round(level * COINS.length)) : 0;
  return (
    <div className="coin-jar" aria-label={`${coins} Münzen im Glas`} role="img">
      <svg viewBox="0 0 60 64" aria-hidden="true">
        <defs>
          <linearGradient id="glass" x1="0" x2="1">
            <stop offset="0" stopColor="#dff3f5" stopOpacity="0.55" />
            <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.25" />
            <stop offset="1" stopColor="#bfe3e8" stopOpacity="0.6" />
          </linearGradient>
          <clipPath id="jar-inside">
            <path d="M12 18 Q 10 22 10 30 L10 54 Q 10 60 16 60 L44 60 Q 50 60 50 54 L50 30 Q 50 22 48 18 Z" />
          </clipPath>
        </defs>
        {/* Muenzen im Glas */}
        <g clipPath="url(#jar-inside)">
          {COINS.slice(0, shown).map((c, i) => (
            <g key={i} transform={`translate(${c.x} ${c.y}) rotate(${c.tilt})`}>
              <ellipse rx="5.5" ry="2.6" fill="#c9962b" />
              <ellipse rx="5.5" ry="2.6" cy="-1" fill="#f2c14e" />
              <ellipse rx="3" ry="1.2" cy="-1" fill="#f8d77e" />
            </g>
          ))}
        </g>
        {/* Glas */}
        <path d="M12 18 Q 10 22 10 30 L10 54 Q 10 60 16 60 L44 60 Q 50 60 50 54 L50 30 Q 50 22 48 18 Z" fill="url(#glass)" stroke="#9fc9cf" strokeWidth="1.6" />
        <path d="M15 26 L15 52" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
        {/* Rand + Deckel-Kordel */}
        <rect x="11" y="12" width="38" height="7" rx="3" fill="#cfe9ec" stroke="#9fc9cf" strokeWidth="1.4" />
        <path d="M11 15.5 H49" stroke="#b07a45" strokeWidth="1.6" />
      </svg>
      <span className="jar-note">{coins}</span>
    </div>
  );
}
