// Aufstell-Kalender aus Pappe mit Spiralbindung, steht auf dem Verkaufstisch.

/** wall: an die Wand gehaengt (Nagel und Schnur statt Aufsteller) */
export function DeskCalendar({ now, wall }: { now: number; wall?: boolean }) {
  const d = new Date(now);
  const month = d.toLocaleDateString('de-DE', { month: 'long' });
  const weekday = d.toLocaleDateString('de-DE', { weekday: 'long' });
  const rings = [22, 32, 42, 52, 62, 72];
  return (
    <svg className="desk-cal-svg" viewBox={wall ? '0 -14 100 100' : '0 0 96 92'} aria-hidden="true">
      <defs>
        <linearGradient id="dc-page" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffdf6" />
          <stop offset="1" stopColor="#efe7d6" />
        </linearGradient>
        <linearGradient id="dc-back" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5a3d26" />
          <stop offset="1" stopColor="#3e2918" />
        </linearGradient>
      </defs>
      {/* Schatten auf dem Tisch */}
      {wall ? (
        <g>
          <path d="M50 -10 L 22 12 M50 -10 L 78 12" stroke="#d9c08f" strokeWidth="1.4" />
          <circle cx="50" cy="-10" r="2.6" fill="#5a4a3a" />
          <path d="M12 10 L88 10 L88 84 L12 84 Z" fill="url(#dc-back)" />
        </g>
      ) : (
        <g>
          <ellipse cx="50" cy="86" rx="44" ry="5" fill="rgba(40,20,5,0.35)" />
          {/* Rueckwand (Aufsteller), schaut oben und rechts hervor */}
          <path d="M14 10 L86 10 L92 84 L8 84 Z" fill="url(#dc-back)" />
        </g>
      )}
      {/* Blattstapel: einzelne Kanten unten */}
      <path d="M10 80 L90 80 L90.5 84 L9.5 84 Z" fill="#e2d8c3" />
      <path d="M10 78 H90 M10 80.2 H90 M10 82.3 H90" stroke="#cbbfa6" strokeWidth="0.6" />
      {/* vorderes Blatt, leicht nach hinten geneigt */}
      <path d="M13 14 L87 14 L90 78 L10 78 Z" fill="url(#dc-page)" stroke="#d8ccb4" strokeWidth="0.6" />
      {/* Kopfzeile mit Monat */}
      <path d="M13 14 L87 14 L87.8 30 L12.2 30 Z" fill="#c8392d" />
      <text x="50" y="26" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff" letterSpacing="0.6">
        {month.toUpperCase()}
      </text>
      {/* Tag */}
      <text x="50" y="62" textAnchor="middle" fontSize="31" fontWeight="800" fill="#2b2016">
        {d.getDate()}
      </text>
      <text x="50" y="73" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#7a6a55">
        {weekday}
      </text>
      {/* Spiralbindung */}
      {rings.map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="14" rx="2.2" ry="5" fill="none" stroke="#9a9a9a" strokeWidth="1.6" />
          <path d={`M${x - 2.2} 14 a2.2 5 0 0 1 4.4 0`} fill="none" stroke="#e8e8e8" strokeWidth="0.9" />
          <circle cx={x} cy="17.2" r="1.1" fill="#5a4a3a" />
        </g>
      ))}
    </svg>
  );
}
