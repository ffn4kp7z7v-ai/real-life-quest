import { formatDue, formatMoment } from '../domain/format';
import type { Task } from '../domain/types';
import { dayStart, occurrenceLabel, nextOccurrences, type Series } from '../domain/series';
import { customerOf, theme } from '../theme';

interface Props {
  away: Task[];
  series: Series[];
  onOpenSeries: (s: Series) => void;
  onAddSeries: () => void;
  now: number;
  onOpen: (t: Task) => void;
  onRecall: (t: Task) => void;
}

export function JungleScreen({ away, series, onOpenSeries, onAddSeries, now, onOpen, onRecall }: Props) {
  return (
    <div className="page">
      <h2 className="page-title">{theme.away.tabIcon} {theme.away.title}</h2>
      <p className="muted">Weggeschickte Kunden. Sie stellen sich zur angegebenen Zeit von selbst wieder an.</p>
      {away.length === 0 ? (
        <div className="card empty-card">
          <div className="empty-emoji">🍃</div>
          <p>Gerade ist niemand {theme.awayPlace} unterwegs.</p>
        </div>
      ) : (
        <ul className="list">
          {away.map((t) => (
            <li key={t.id} className="card list-item">
              <button className="list-main" onClick={() => onOpen(t)}>
                <span className="list-emoji">{customerOf(t.customerId).emoji}</span>
                <span className="list-text">
                  <strong>{t.title}</strong>
                  <span className="muted small">
                    zurück {formatMoment(t.snoozedUntil ?? now, now)} · {formatDue(t.dueAt, now)}
                  </span>
                </span>
              </button>
              <button className="btn btn-small" onClick={() => onRecall(t)}>
                ↩ Zurückholen
              </button>
            </li>
          ))}
        </ul>
      )}

      <h3 className="section-title">🔁 Stammkunden</h3>
      <p className="muted small light">Kommen regelmäßig wieder – z. B. Müllabfuhr, Pflanzen gießen, Miete oder Abos.</p>
      <SeriesList list={series.filter((s) => !s.warranty)} now={now} onOpen={onOpenSeries} />
      {series.some((s) => s.warranty) && (
        <>
          <h3 className="section-title">🧾 Garantien</h3>
          <p className="muted small light">Kommen einmal – eine Woche bevor die Garantie abläuft.</p>
          <SeriesList list={series.filter((s) => s.warranty)} now={now} onOpen={onOpenSeries} />
        </>
      )}
      <button className="btn btn-small add-series" onClick={onAddSeries}>
        ＋ Stammkunde hinzufügen
      </button>
    </div>
  );
}

function SeriesList({ list, now, onOpen }: { list: Series[]; now: number; onOpen: (s: Series) => void }) {
  return (
    <ul className="list">
      {list.map((s) => {
        const next = nextOccurrences(s, now, 1)[0];
        const sub = s.warranty
          ? `Garantie bis ${new Date(dayStart(s.warranty.until)).toLocaleDateString('de-DE')}`
          : next
            ? `nächster Termin ${new Date(dayStart(next.date)).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' })}: ${occurrenceLabel(s, next)}`
            : 'keine weiteren Termine';
        return (
          <li key={s.id} className="card list-item">
            <button className="list-main" onClick={() => onOpen(s)}>
              <span className="list-emoji">{customerOf(s.customerId).emoji}</span>
              <span className="list-text">
                <strong>{s.name}</strong>
                <span className="muted small">{sub}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
