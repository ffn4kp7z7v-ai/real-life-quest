import { formatDue } from '../domain/format';
import { mood } from '../domain/logic';
import type { Task } from '../domain/types';
import { customerOf, theme } from '../theme';
import { gistOf } from './CafeScreen';
import { Animal } from './scene/Animal';

interface Props {
  queue: Task[];
  now: number;
  onPick: (t: Task) => void;
  onOpen: (t: Task) => void;
}

/** Alle Wartenden: nur der Kopf, daneben das Anliegen als Notiz. Antippen holt den Kunden ans Fenster. */
export function WaitingSheet({ queue, now, onPick, onOpen }: Props) {
  if (!queue.length) return <p className="muted">Gerade wartet niemand. Genieß die Aussicht!</p>;
  return (
    <div className="waiting">
      <p className="muted small">Tippe einen Kunden an, um ihn als Nächsten ans Fenster zu holen.</p>
      <ul className="waiting-list">
        {queue.map((t, i) => {
          const c = customerOf(t.customerId);
          const m = mood(t, now);
          const gist = gistOf(t)?.replace(/^📌\s*/, '');
          return (
            <li key={t.id} className={`waiting-row mood-${m}`}>
              <button className="waiting-pick" onClick={() => onPick(t)} aria-label={`${c.name} ans Fenster holen: ${t.title}`}>
                <span className="waiting-head">
                  <Animal id={t.customerId} head className="head-svg" />
                  {i === 0 && <span className="waiting-front">am Fenster</span>}
                </span>
                <span className="waiting-note" style={{ rotate: `${((i * 37) % 5) - 2}deg` }}>
                  <strong>
                    {theme.kindIcons[t.kind]} {t.title}
                  </strong>
                  {gist && <span className="waiting-gist">{gist}</span>}
                  <span className={`waiting-due mood-${m}`}>
                    {formatDue(t.dueAt, now)}
                    {t.returnedAt ? ' · zurück' : ''}
                  </span>
                </span>
              </button>
              <button className="waiting-info" onClick={() => onOpen(t)} aria-label={`Details zu ${t.title}`}>
                ›
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
