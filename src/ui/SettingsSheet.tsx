import type { Settings } from '../data/settings';

interface Props {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
}

export function SettingsSheet({ settings, onChange }: Props) {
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
    </div>
  );
}
