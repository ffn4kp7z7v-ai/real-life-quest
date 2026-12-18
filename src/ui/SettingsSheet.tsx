import { useState } from 'react';
import type { Settings } from '../data/settings';

interface Props {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  onTutorial: () => void;
  onResetAll: () => void;
}

export function SettingsSheet({ settings, onChange, onTutorial, onResetAll }: Props) {
  const [confirm, setConfirm] = useState(false);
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
        <small className="muted">Das Startgeld gibt es nur beim ersten Mal.</small>
      </div>
      <div className="field">
        <span>Alles zurücksetzen</span>
        {confirm ? (
          <div className="seg light-seg">
            <button className="btn btn-danger" onClick={onResetAll}>
              Ja, alles löschen
            </button>
            <button className="btn btn-ghost" onClick={() => setConfirm(false)}>
              Abbrechen
            </button>
          </div>
        ) : (
          <button className="btn btn-ghost" onClick={() => setConfirm(true)}>
            🧨 Alles zurücksetzen
          </button>
        )}
        <small className="muted">
          Löscht alle Kunden, Fotos, Stammkunden, Münzen und Deko auf diesem Handy. Danach startet das Tutorial neu – mit
          Startgeld.
        </small>
      </div>
    </div>
  );
}
