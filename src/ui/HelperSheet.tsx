import { useState } from 'react';
import type { Task } from '../domain/types';
import type { Series } from '../domain/series';
import { activeContracts } from '../domain/helpers';
import { perMonth } from '../domain/stats';
import { euro } from '../domain/spend';
import { formatDue } from '../domain/format';
import { customerOf, theme } from '../theme';

/** Wochen-Kunde: die 3 Vorschlaege der Woche */
export function PlanView({ helper, tasks, now, onPin, onDone }: {
  helper: Task;
  tasks: Task[];
  now: number;
  onPin: (ids: string[]) => void;
  onDone: () => void;
}) {
  const picks = (helper.picks ?? []).map((id) => tasks.find((t) => t.id === id)).filter((t): t is Task => !!t);
  const open = picks.filter((t) => t.status !== 'erledigt');
  return (
    <div className="helper-sheet" data-testid="plan-view">
      {picks.length === 0 ? (
        <p>Diese Woche ist nichts offen – genieß die Ruhe! 🌴</p>
      ) : (
        <>
          <p>
            Ich hab für dich sortiert: <b>Das sind die {picks.length} wichtigsten</b> diese Woche. Schaffst du alle bis Sonntag, gibt's{' '}
            <b>+20 {theme.currency.emoji}</b> extra!
          </p>
          <ol className="plan-list">
            {picks.map((t) => (
              <li key={t.id} className={t.status === 'erledigt' ? 'is-done' : ''}>
                <span className="plan-emoji">{t.status === 'erledigt' ? '✅' : customerOf(t.customerId).emoji}</span>
                <span className="list-text">
                  <strong>{t.title}</strong>
                  <span className="muted small">{t.status === 'erledigt' ? 'erledigt' : formatDue(t.dueAt, now)}</span>
                </span>
              </li>
            ))}
          </ol>
          {open.length > 0 && (
            <button className="btn btn-ghost btn-block" onClick={() => onPin(open.map((t) => t.id))} data-testid="plan-pin">
              👉 Die {open.length === 1 ? 'eine' : `${open.length}`} nach vorn ans Fenster holen
            </button>
          )}
        </>
      )}
      <button className="btn btn-primary btn-block" onClick={onDone} data-testid="plan-ok">
        ✓ Abgemacht!
      </button>
    </div>
  );
}

/** Abo-Check: alle laufenden Abos mit Monatskosten – behalten oder kuendigen */
export function AboCheckView({ series, now, onCancel, onDone }: {
  series: Series[];
  now: number;
  onCancel: (seriesId: string) => void;
  onDone: () => void;
}) {
  const [kept, setKept] = useState<Set<string>>(new Set());
  const list = activeContracts(series);
  const monthly = (s: Series) => (s.contract?.amount ?? 0) * perMonth(s, now);
  const total = list.reduce((a, s) => a + monthly(s), 0);
  return (
    <div className="helper-sheet" data-testid="abo-check">
      <p>
        Monats-Check! Du hast <b>{list.length} {list.length === 1 ? 'Abo' : 'Abos'}</b>
        {total > 0 && (
          <>
            {' '}
            für zusammen <b>{euro(total)}</b> im Monat ({euro(total * 12)} im Jahr)
          </>
        )}
        . Brauchst du die alle noch?
      </p>
      <ul className="abo-check-list">
        {list.map((s) => (
          <li key={s.id} className={kept.has(s.id) ? 'is-kept' : ''}>
            <span className="list-text">
              <strong>{s.contract!.provider || s.title || s.name}</strong>
              <span className="muted small">{s.contract!.amount !== undefined ? `${euro(monthly(s))} / Monat` : 'Betrag unbekannt'}</span>
            </span>
            <button className="chip" onClick={() => setKept(new Set(kept).add(s.id))}>
              {kept.has(s.id) ? '👍 Bleibt' : '👍 Brauch ich'}
            </button>
            <button className="chip" onClick={() => onCancel(s.id)}>
              ✂️ Kündigen
            </button>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="muted">Alle Abos sind gekündigt. Stark! 🐷</p>}
      <button className="btn btn-primary btn-block" onClick={onDone} data-testid="abo-check-done">
        ✓ Fertig geprüft
      </button>
    </div>
  );
}
