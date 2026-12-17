import { mood } from '../domain/logic';
import { formatDue, formatEuro } from '../domain/format';
import type { Task } from '../domain/types';
import { customerOf, fill, pickStable, theme } from '../theme';
import { PatienceBar } from './PatienceBar';
import { BeachView } from './scene/BeachView';
import { Roof } from './scene/Roof';
import { phaseAt } from './scene/daytime';

export interface LeaveEffect {
  key: number;
  kind: 'served' | 'snoozed';
  customerId: string;
  line: string;
  coins?: number;
  tip?: number;
}

interface Props {
  queue: Task[];
  now: number;
  effect: LeaveEffect | null;
  onServe: (t: Task) => void;
  onSnooze: (t: Task) => void;
  onOpen: (t: Task) => void;
  onNew: () => void;
  onCamera: (file: File) => void;
  photoCounts: Map<string, number>;
  onCalendar: () => void;
  /** Termine in den naechsten 7 Tagen (fuer den Tischkalender) */
  soon: number;
  buttonSide: 'right' | 'left';
}

/** Kernaussage des Briefs (erste Zeile der Zusammenfassung), falls vorhanden */
export function gistOf(task: Task): string | undefined {
  const first = task.note?.split('\n')[0].trim();
  if (!first || first.replace(/^📌\s*/, '') === task.title) return undefined;
  return first.startsWith('📌') ? first : undefined;
}

export function speechLine(task: Task, now: number): string {
  if (task.seriesKey && task.dueAt) {
    const today = new Date(task.dueAt).toDateString() === new Date(now).toDateString();
    return fill(today ? theme.regularLines.today : theme.regularLines.evening, { title: task.title });
  }
  if (task.returnedAt) return `${theme.returnedLine} ${task.title}.`;
  const m = mood(task, now);
  return fill(pickStable(theme.moodLines[m], task.id), { title: task.title });
}

export function CafeScreen({ queue, now, effect, onServe, onSnooze, onOpen, onNew, onCamera, photoCounts, onCalendar, soon, buttonSide }: Props) {
  const [front, ...rest] = queue;
  const phase = phaseAt(new Date(now));

  return (
    <div className="cafe">
      <div className="shop-window">
        <Roof />
        <div className={`window-body side-${buttonSide}`}>
        <div className={`window-inner phase-${phase}`}>
          <BeachView phase={phase} />
          {effect && (
            <div key={effect.key} className={`leaving leaving-${effect.kind}`} aria-live="polite">
              <div className="leaving-emoji">{customerOf(effect.customerId).emoji}</div>
              <div className="leaving-line">{effect.line}</div>
              {effect.coins !== undefined && (
                <div className="coin-pop">
                  +{effect.coins} {theme.currency.emoji}
                  {effect.tip ? (
                    <small>
                      {effect.tip > 0 ? `inkl. ${effect.tip} Trinkgeld` : `${effect.tip} (überfällig)`}
                    </small>
                  ) : null}
                </div>
              )}
            </div>
          )}

          {effect ? null : front ? (
            <FrontCustomer key={front.id} task={front} now={now} photos={photoCounts.get(front.id) ?? 0} onOpen={() => onOpen(front)} />
          ) : (
            <div className="hang-sign" role="status">
              <span className="hang-small">{theme.emptyQueue.text}</span>
              <strong>{theme.emptyQueue.titles[phase]}</strong>
            </div>
          )}
        </div>
        <div className="side-rail">
          <label className="round-btn cam" aria-label="Kunden per Foto anlegen">
            📷
            <input
              type="file"
              accept="image/*"
              capture="environment"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (f) onCamera(f);
              }}
            />
          </label>
          <button className="round-btn plus" onClick={onNew} aria-label="Neuer Kunde">
            ＋
          </button>
        </div>
        </div>
        <div className="counter-pole" />
        {front && !effect && (
          <div className="counter">
            <button className="btn btn-serve" onClick={() => onServe(front)}>
              ✓ Bedienen
            </button>
            <button className="btn btn-snooze" onClick={() => onSnooze(front)}>
              🌿 Wegschicken
            </button>
          </div>
        )}
      </div>

      <section className="sales-table" aria-label="Verkaufstisch">
        <div className="table-items">
          <button className="desk-cal" onClick={onCalendar} aria-label="Kalender öffnen">
            <span className="desk-cal-rings" aria-hidden="true" />
            <span className="desk-cal-month">{new Date(now).toLocaleDateString('de-DE', { month: 'short' }).replace('.', '')}</span>
            <span className="desk-cal-day">{new Date(now).getDate()}</span>
            {soon > 0 && <span className="desk-cal-badge">{soon}</span>}
          </button>
          <div className="note-slip" aria-label={`${rest.length} warten noch`}>
            <span className="note-big">{rest.length}</span>
            <span>{rest.length === 1 ? 'wartet noch' : 'warten noch'}</span>
          </div>
        </div>
        {rest.length > 0 && (
          <ol className="queue">
            {rest.map((t) => (
              <li key={t.id}>
                <button className={`queue-item mood-${mood(t, now)}`} onClick={() => onOpen(t)}>
                  <span className="queue-emoji">{customerOf(t.customerId).emoji}</span>
                  <span className="queue-order">{theme.kindIcons[t.kind]}</span>
                  <span className="queue-text">
                    <strong>{t.title}</strong>
                    <span className="muted small">
                      {formatDue(t.dueAt, now)}
                      {t.returnedAt ? ' · zurück' : ''}
                      {photoCounts.get(t.id) ? ` · 📷 ${photoCounts.get(t.id)}` : ''}
                    </span>
                  </span>
                  <PatienceBar task={t} now={now} compact />
                </button>
              </li>
            ))}
          </ol>
        )}
      </section>

    </div>
  );
}

function FrontCustomer({ task, now, photos, onOpen }: { task: Task; now: number; photos: number; onOpen: () => void }) {
  const c = customerOf(task.customerId);
  const m = mood(task, now);
  const gist = gistOf(task);
  return (
    <button className={`front mood-${m}`} onClick={onOpen} aria-label={`Details: ${task.title}`}>
      <div className="bubble">
        <p>{speechLine(task, now)}</p>
        {gist && <p className="bubble-gist">{gist}</p>}
        <div className="bubble-meta">
          <span className="tag">
            {theme.kindIcons[task.kind]} {theme.kindLabels[task.kind]}
          </span>
          <span className={`tag due mood-${m}`}>{formatDue(task.dueAt, now)}</span>
          {task.amount !== undefined && <span className="tag">{formatEuro(task.amount)}</span>}
          {photos > 0 && <span className="tag">📷 {photos}</span>}
        </div>
      </div>
      <div className="customer">
        <span className="customer-emoji">{c.emoji}</span>
        <span className="customer-mood">{theme.moodEmoji[m]}</span>
      </div>
      <div className="customer-name">{c.name}</div>
      <PatienceBar task={task} now={now} />
    </button>
  );
}
