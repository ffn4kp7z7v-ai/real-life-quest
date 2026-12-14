import { useState } from 'react';
import { HOUR, snoozeOptions } from '../domain/logic';
import { formatMoment } from '../domain/format';
import type { Task } from '../domain/types';
import { customerOf } from '../theme';

interface Props {
  task: Task;
  now: number;
  onPick: (until: number) => void;
}

function toLocalInput(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function SnoozeSheet({ task, now, onPick }: Props) {
  const [custom, setCustom] = useState(toLocalInput(now + 2 * HOUR));
  const customTs = custom ? new Date(custom).getTime() : NaN;
  const c = customerOf(task.customerId);

  const warn = (until: number) => task.dueAt !== undefined && until > task.dueAt;

  return (
    <div className="snooze">
      <p className="muted">
        {c.emoji} {c.name} geht solange in den Dschungel und stellt sich danach wieder an.
      </p>
      <div className="snooze-list">
        {snoozeOptions(now).map((o) => (
          <button key={o.id} className={`snooze-opt ${warn(o.until) ? 'warn' : ''}`} onClick={() => onPick(o.until)}>
            <strong>{o.label}</strong>
            <span className="muted small">{formatMoment(o.until, now)}</span>
            {warn(o.until) && <span className="warn-text">⚠ nach der Frist</span>}
          </button>
        ))}
      </div>
      <div className="field">
        <span>Eigener Zeitpunkt</span>
        <div className="row">
          <input type="datetime-local" value={custom} onChange={(e) => setCustom(e.target.value)} />
          <button
            className="btn btn-primary"
            disabled={Number.isNaN(customTs) || customTs <= now}
            onClick={() => onPick(customTs)}
          >
            OK
          </button>
        </div>
        {!Number.isNaN(customTs) && warn(customTs) && (
          <small className="warn-text">⚠ Dieser Zeitpunkt liegt nach der Frist.</small>
        )}
      </div>
    </div>
  );
}
