// Unsichtbare SVG-Filter fuer die Figuren: #storybook (Bilderbuch) und #pixelate (Neon-Bar).
export function SceneFilters() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <filter id="storybook" x="-8%" y="-8%" width="116%" height="116%">
        <feMorphology in="SourceAlpha" operator="dilate" radius="1.3" result="fat" />
        <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="3" result="noise" />
        <feDisplacementMap in="fat" in2="noise" scale="2.4" result="wobble" />
        <feFlood floodColor="#2a1d14" />
        <feComposite in2="wobble" operator="in" result="ink" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.2" result="wet" />
        {/* Gouache-Koernung: feines Rauschen hellt/dunkelt die Farbe leicht */}
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="grain" />
        <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.4 0.66" result="grainA" />
        <feComposite in="grainA" in2="wet" operator="in" result="grainIn" />
        {/* Pinsel-Schatten unten rechts gibt Volumen */}
        <feOffset in="SourceAlpha" dx="-3.5" dy="-4" result="shift" />
        <feComposite in="SourceAlpha" in2="shift" operator="out" result="rim" />
        <feGaussianBlur in="rim" stdDeviation="2.2" result="rimSoft" />
        <feFlood floodColor="#3a2410" floodOpacity="0.32" />
        <feComposite in2="rimSoft" operator="in" result="shade0" />
        <feComposite in="shade0" in2="SourceAlpha" operator="in" result="shade" />
        <feMerge>
          <feMergeNode in="ink" />
          <feMergeNode in="wet" />
          <feMergeNode in="shade" />
          <feMergeNode in="grainIn" />
        </feMerge>
      </filter>
      {/* Pixel-Look fuer die Neon-Bar: dunkle Kontur, dann in 4er-Bloecke rastern */}
      <filter id="pixelate" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
        <feMorphology in="SourceAlpha" operator="dilate" radius="1.5" result="fat" />
        <feFlood floodColor="#05090c" />
        <feComposite in2="fat" operator="in" result="line" />
        <feMerge result="lined">
          <feMergeNode in="line" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
        <feFlood x="2" y="2" width="1" height="1" floodColor="#000" />
        <feComposite width="4" height="4" />
        <feTile result="grid" />
        <feComposite in="lined" in2="grid" operator="in" />
        <feMorphology operator="dilate" radius="2" />
      </filter>
    </svg>
  );
}
