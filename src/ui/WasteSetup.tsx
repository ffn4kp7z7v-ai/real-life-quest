// Abfallkalender einrichten: suchen lassen, Datei (ICS/PDF), Foto oder fertiger Plan.
import { useRef, useState } from 'react';
import { parseWasteIcs, parseWasteLines } from '../domain/importParse';
import { dateKey, dayStart, WASTE, type Occurrence } from '../domain/series';
import { theme } from '../theme';
import { Animal } from './scene/Animal';

interface Props {
  now: number;
  onSave: (name: string, occurrences: Occurrence[]) => void;
  onPlan: () => void;
  onManual: () => void;
}

export function WasteSetup({ now, onSave, onPlan, onManual }: Props) {
  const [place, setPlace] = useState('');
  const [busy, setBusy] = useState<number | null>(null);
  const [msg, setMsg] = useState<string>();
  const [found, setFound] = useState<Occurrence[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const camRef = useRef<HTMLInputElement>(null);
  const r = theme.regular;

  async function read(file: File) {
    setMsg(undefined);
    setBusy(0);
    try {
      let occ: Occurrence[];
      const raw = file.name.toLowerCase().endsWith('.ics') || file.type === 'text/calendar' ? await file.text() : undefined;
      if (raw) occ = parseWasteIcs(raw);
      else {
        const { fileText } = await import('../photo/pdf');
        const { lines } = await fileText(file, (p) => setBusy(p));
        occ = parseWasteLines(lines, now);
      }
      const future = occ.filter((o) => dayStart(o.date) >= dayStart(dateKey(now)));
      setFound(future);
      setMsg(
        future.length
          ? `Gefunden: ${future.length} Abholtermine. Stimmt das so?`
          : 'Ich konnte keine Termine finden. Versuch eine ICS-Datei – die gibt es meist auf der Seite deines Abfallbetriebs.',
      );
    } catch {
      setMsg('Die Datei konnte ich nicht lesen.');
    } finally {
      setBusy(null);
    }
  }

  const search = () => {
    const q = encodeURIComponent(`Abfuhrkalender ${place.trim()} ics download`);
    window.open(`https://duckduckgo.com/?q=${q}`, '_blank', 'noopener');
  };

  const counts = new Map<string, number>();
  for (const o of found) for (const i of o.items) counts.set(i, (counts.get(i) ?? 0) + 1);

  return (
    <div className="detail setup">
      <div className="setup-hero">
        <Animal id={r.id} className="setup-animal" />
        <p className="setup-say">
          <strong>{r.name}:</strong> Gib mir deinen Abfuhrkalender – dann stehe ich immer am Vorabend am Fenster, bevor eine
          Tonne raus muss.
        </p>
      </div>

      <h3 className="section-title dark">1 · Kalender finden</h3>
      <div className="setup-row">
        <input
          className="input"
          placeholder="Ort oder PLZ"
          value={place}
          onChange={(e) => setPlace(e.target.value)}
          aria-label="Ort oder PLZ"
        />
        <button className="btn btn-ghost" onClick={search} disabled={!place.trim()}>
          🔎 Suchen
        </button>
      </div>
      <p className="muted small">
        Öffnet eine Websuche nach dem Kalender deines Orts. Lade dort die <b>ICS</b>- oder <b>PDF</b>-Datei herunter und
        gib sie mir hier:
      </p>

      <h3 className="section-title dark">2 · Datei geben</h3>
      <div className="add-src">
        <button className="plan-opt" onClick={() => fileRef.current?.click()} disabled={busy !== null}>
          <span className="list-emoji">📄</span>
          <span className="list-text">
            <strong>Datei wählen</strong>
            <span className="muted small">ICS, PDF oder Bild</span>
          </span>
        </button>
        <button className="plan-opt" onClick={() => camRef.current?.click()} disabled={busy !== null}>
          <span className="list-emoji">📷</span>
          <span className="list-text">
            <strong>Foto vom Plan</strong>
            <span className="muted small">Ich lese die Termine</span>
          </span>
        </button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept=".ics,.pdf,text/calendar,application/pdf,image/*"
        hidden
        data-testid="waste-file"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (f) void read(f);
        }}
      />
      <input
        ref={camRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (f) void read(f);
        }}
      />
      {busy !== null && (
        <div className="ocr-progress">
          <span>{r.emoji} liest…</span>
          <progress value={busy} max={1} />
        </div>
      )}
      {msg && <p className="found">{msg}</p>}

      {found.length > 0 && (
        <div className="setup-result">
          <div className="waste">
            {[...counts].map(([k, n]) => (
              <span key={k} className={`waste-tag w-${k}`}>
                {WASTE[k as keyof typeof WASTE].emoji} {WASTE[k as keyof typeof WASTE].label} · {n}×
              </span>
            ))}
          </div>
          <ul className="dates">
            {found.slice(0, 4).map((o) => (
              <li key={o.date}>
                <span className="date">
                  {new Date(dayStart(o.date)).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' })}
                </span>
                <span className="waste">{o.items.map((i) => WASTE[i].label).join(' + ')}</span>
              </li>
            ))}
            {found.length > 4 && <li className="muted small">… und {found.length - 4} weitere</li>}
          </ul>
          <button className="btn btn-primary btn-block" onClick={() => onSave('Abfallkalender', found)}>
            ✓ Übernehmen
          </button>
        </div>
      )}

      <h3 className="section-title dark">Oder</h3>
      <div className="add-src">
        <button className="plan-opt" onClick={onPlan}>
          <span className="list-emoji">🗑</span>
          <span className="list-text">
            <strong>Abfallkalender 2027</strong>
            <span className="muted small">Fertiger Plan</span>
          </span>
        </button>
        <button className="plan-opt" onClick={onManual}>
          <span className="list-emoji">✏️</span>
          <span className="list-text">
            <strong>Selbst eintragen</strong>
            <span className="muted small">z. B. jeden 2. Dienstag</span>
          </span>
        </button>
      </div>
    </div>
  );
}
