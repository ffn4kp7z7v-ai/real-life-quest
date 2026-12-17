import type { Settings } from '../data/settings';

interface Props {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  onTutorial: () => void;
}

export function SettingsSheet({ settings, onChange, onTutorial }: Props) {
  return (
    <div className="settings">
      <div className="field">
        <span>Knöpfe ＋ und 📷</span>
        <div className="seg light-seg">
          <button className={settings.buttonSide === 'left' ? 'on' : ''} onClick={() => onChange({ buttonSide: 'left' })}>
            ◀ Links
          </button>
          <button className={settings.buttonSide === 'right' ? 'on' : ''} onClick={() => onChange({ buttonSide: 'right' })}>
            Rechts ▶
          </button>
        </div>
        <small className="muted">Links ist für Linkshänder mit dem Daumen leichter zu erreichen.</small>
      </div>
      <div className="field">
        <span>Bewegung</span>
        <div className="seg light-seg">
          <button className={settings.motion ? 'on' : ''} onClick={() => onChange({ motion: true })}>
            🌊 An
          </button>
          <button className={!settings.motion ? 'on' : ''} onClick={() => onChange({ motion: false })}>
            😴 Aus
          </button>
        </div>
        <small className="muted">Aus: Wellen, Palmen, Sterne und Kunden stehen still.</small>
      </div>
      <div className="field">
        <span>Tutorial</span>
        <button className="btn btn-ghost" onClick={onTutorial}>
          🎓 Tutorial nochmal spielen
        </button>
      </div>
    </div>
  );
}
