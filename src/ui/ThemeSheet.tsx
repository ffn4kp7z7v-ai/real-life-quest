import { themes } from '../theme';
import { WindowView } from './CafeScreen';
import { Animal } from './scene/Animal';
import { phaseAt } from './scene/daytime';

interface Props {
  current: string;
  now: number;
  onPick: (id: string) => void;
}

/** Auswahl des Ladens: jedes Thema mit Aussicht und ein paar seiner Kunden */
export function ThemeSheet({ current, now, onPick }: Props) {
  const phase = phaseAt(new Date(now));
  return (
    <div className="theme-pick">
      <p className="muted small">
        Gleiches Spiel, anderer Laden. Deine Kunden, Münzen und Deko bleiben – die Kunden verwandeln sich in die Figuren
        des neuen Ladens.
      </p>
      {themes.map((t) => (
        <button
          key={t.id}
          className={`theme-card scene-${t.scene}${t.id === current ? ' is-current' : ''}`}
          onClick={() => onPick(t.id)}
          aria-pressed={t.id === current}
        >
          <span className="theme-view">
            <WindowView phase={phase} scene={t.scene} />
            <span className="theme-chars">
              {[t.customers[0], t.customers[2], t.regular].map((c) => (
                <Animal key={c.id} id={c.id} raw className="theme-char" />
              ))}
            </span>
          </span>
          <span className="theme-text">
            <strong>
              {t.signIcon} {t.shopName}
            </strong>
            <span className="small">{t.pitch}</span>
            <span className="theme-names small">
              {t.customers.slice(0, 4).map((c) => c.name).join(' · ')} …
            </span>
            {t.id === current && <span className="theme-badge">Dein Laden</span>}
          </span>
        </button>
      ))}
    </div>
  );
}
