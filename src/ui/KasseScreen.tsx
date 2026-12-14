import { dayKey, streak } from '../domain/logic';
import { formatMoment } from '../domain/format';
import type { Task } from '../domain/types';
import { customerOf, theme } from '../theme';

interface Props {
  done: Task[];
  now: number;
  onReopen: (t: Task) => void;
}

export function KasseScreen({ done, now, onReopen }: Props) {
  const coins = done.reduce((s, t) => s + (t.coinsEarned ?? 0), 0);
  const today = dayKey(now);
  const todayDone = done.filter((t) => t.completedAt && dayKey(t.completedAt) === today);
  const todayCoins = todayDone.reduce((s, t) => s + (t.coinsEarned ?? 0), 0);
  const days = streak(
    done.map((t) => t.completedAt ?? 0),
    now,
  );
  const recent = [...done].sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0)).slice(0, 30);

  return (
    <div className="page">
      <h2 className="page-title">💰 Kasse</h2>
      <div className="stats">
        <div className="stat card">
          <div className="stat-value">
            {coins} {theme.currency.emoji}
          </div>
          <div className="muted small">{theme.currency.name} gesamt</div>
        </div>
        <div className="stat card">
          <div className="stat-value">{todayDone.length}</div>
          <div className="muted small">heute bedient (+{todayCoins})</div>
        </div>
        <div className="stat card">
          <div className="stat-value">🔥 {days}</div>
          <div className="muted small">{days === 1 ? 'Tag' : 'Tage'} in Folge</div>
        </div>
      </div>

      <h3 className="section-title">Zuletzt bedient</h3>
      {recent.length === 0 ? (
        <p className="muted">Noch keine Kunden bedient. Auf geht's!</p>
      ) : (
        <ul className="list">
          {recent.map((t) => (
            <li key={t.id} className="card list-item">
              <span className="list-main static">
                <span className="list-emoji">{customerOf(t.customerId).emoji}</span>
                <span className="list-text">
                  <strong>{t.title}</strong>
                  <span className="muted small">
                    {formatMoment(t.completedAt ?? now, now)} · +{t.coinsEarned ?? 0} {theme.currency.emoji}
                  </span>
                </span>
              </span>
              <button className="btn btn-small btn-ghost" onClick={() => onReopen(t)} title="Zurück in die Schlange">
                ↩
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
