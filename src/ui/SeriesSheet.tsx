import { useState } from 'react';
import { dayStart, nextOccurrences, toIcs, WASTE, type Series } from '../domain/series';
import { customerOf } from '../theme';

interface Props {
  series: Series;
  now: number;
  onDelete: () => void;
}

function downloadIcs(s: Series, now: number) {
  const blob = new Blob([toIcs(s, now)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${s.name.replace(/[^\wäöüÄÖÜß-]+/g, '-')}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function SeriesSheet({ series, now, onDelete }: Props) {
  const [confirm, setConfirm] = useState(false);
  const upcoming = nextOccurrences(series, now);
  const byMonth = new Map<string, typeof upcoming>();
  for (const o of upcoming) {
    const label = new Date(dayStart(o.date)).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
    byMonth.set(label, [...(byMonth.get(label) ?? []), o]);
  }
  const c = customerOf(series.customerId);

  return (
    <div className="detail">
      <div className="detail-hero">
        <span className="detail-emoji">{c.emoji}</span>
        <div>
          <div className="muted small">Stammkunde {c.name}</div>
          <div className="detail-order">{series.name}</div>
        </div>
      </div>
      <p className="muted small">
        Kommt jeweils am Vorabend um {series.remindHour}:00 Uhr ins Café und erinnert dich, die Tonnen
        rauszustellen. Bedienen = Tonne steht draußen.
      </p>

      <button className="btn btn-primary btn-block" onClick={() => downloadIcs(series, now)}>
        📅 In iPhone-Kalender übernehmen
      </button>
      <p className="muted small">
        Speichert alle Termine mit Erinnerung am Vorabend ({series.remindHour}:00) in deinem Kalender – dann
        erinnert dich das Handy auch, wenn die App geschlossen ist.
      </p>

      <h3 className="section-title dark">Nächste Termine ({upcoming.length})</h3>
      {upcoming.length === 0 && <p className="muted">Keine weiteren Termine.</p>}
      {[...byMonth.entries()].map(([month, list]) => (
        <div key={month} className="month">
          <div className="month-name">{month}</div>
          <ul className="dates">
            {list.map((o) => (
              <li key={o.date}>
                <span className="date">
                  {new Date(dayStart(o.date)).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' })}
                </span>
                <span className="waste">
                  {o.items.map((i) => (
                    <span key={i} className={`waste-tag w-${i}`}>
                      {WASTE[i].emoji} {WASTE[i].label}
                    </span>
                  ))}
                  {o.shifted && <span className="waste-tag shifted">! verschoben</span>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <div className="actions">
        {confirm ? (
          <button className="btn btn-danger" onClick={onDelete}>
            Wirklich entfernen?
          </button>
        ) : (
          <button className="btn btn-ghost" onClick={() => setConfirm(true)}>
            🗑 Stammkunde entfernen
          </button>
        )}
      </div>
    </div>
  );
}

/** Auswahl, welchen Plan man als Stammkunden hinzufuegt */
export function AddSeriesSheet({ onPick }: { onPick: (planId: string) => void }) {
  return (
    <div className="detail">
      <p className="muted">
        Ein Stammkunde kommt regelmäßig wieder – zum Beispiel am Abend vor jeder Müllabfuhr.
      </p>
      <button className="plan-opt" onClick={() => onPick('muell-2027')}>
        <span className="list-emoji">🗑</span>
        <span className="list-text">
          <strong>Abfallkalender 2027</strong>
          <span className="muted small">Dein Abfuhrplan · alle Müllarten</span>
        </span>
      </button>
      <p className="muted small">
        Weitere Pläne (z. B. per Foto mit KI-Erkennung oder Kalender-Datei) kommen in einem späteren Schritt.
      </p>
    </div>
  );
}
