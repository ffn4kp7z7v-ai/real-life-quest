import { useState } from 'react';
import { mood } from '../domain/logic';
import { formatDue, formatEuro } from '../domain/format';
import type { Task } from '../domain/types';
import { customerOf, fill, pickStable, theme } from '../theme';
import { PatienceBar } from './PatienceBar';
import { BeachView } from './scene/BeachView';
import { Roof } from './scene/Roof';
import { phaseAt } from './scene/daytime';
import { CoinJar } from './scene/CoinJar';
import { DeskCalendar } from './scene/DeskCalendar';
import { Animal } from './scene/Animal';
import { DecoArt } from './scene/DecoArt';
import { itemOf, type DecoKind, type PlacedDeco } from '../domain/deco';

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
  coins: number;
  deco: PlacedDeco[];
  onShop: () => void;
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
    const waste = task.title.endsWith('rausstellen');
    const l = theme.regularLines;
    return fill(waste ? (today ? l.today : l.evening) : today ? l.otherToday : l.otherEvening, { title: task.title });
  }
  if (task.returnedAt) return `${theme.returnedLine} ${task.title}.`;
  const m = mood(task, now);
  return fill(pickStable(theme.moodLines[m], task.id), { title: task.title });
}

export function CafeScreen({ queue, now, effect, onServe, onSnooze, onOpen, onNew, onCamera, photoCounts, onCalendar, soon, coins, deco, onShop, buttonSide }: Props) {
  const [front, ...rest] = queue;
  const phase = phaseAt(new Date(now));
  // Sprechblase erst nach Antippen einer Figur
  const [selected, setSelected] = useState<string | null>(null);
  const selectedTask = queue.find((t) => t.id === selected);

  return (
    <div className="cafe">
      <div className="shop-window">
        <Roof />
        <DecoLayer placed={deco} where="haengend" />
        <div className={`window-body side-${buttonSide}`}>
        <div className={`window-inner phase-${phase}`}>
          <BeachView phase={phase} />
          <DecoLayer placed={deco} where="fenster" />
          {effect && (
            <div key={effect.key} className={`leaving leaving-${effect.kind}`} aria-live="polite">
              <div className="leaving-emoji"><Animal id={effect.customerId} /></div>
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

          {front ? (
            <Crowd
              queue={queue}
              now={now}
              hideFront={!!effect}
              selected={selected}
              onSelect={(id) => setSelected((cur) => (cur === id ? null : id))}
            />
          ) : (
            !effect && (
              <div className="hang-sign" role="status">
                <span className="hang-small">{theme.emptyQueue.text}</span>
                <strong>{theme.emptyQueue.titles[phase]}</strong>
              </div>
            )
          )}
          {selectedTask && !effect && (
            <Bubble
              key={selectedTask.id}
              task={selectedTask}
              now={now}
              photos={photoCounts.get(selectedTask.id) ?? 0}
              arrowX={slotOf(queue.indexOf(selectedTask)).x}
              onOpen={() => onOpen(selectedTask)}
              onClose={() => setSelected(null)}
            />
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
        <div className="counter-pole">
          <DecoLayer placed={deco} where="topf" />
        </div>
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
            <DeskCalendar now={now} />
            {soon > 0 && <span className="desk-cal-badge">{soon}</span>}
          </button>
          <button className="jar-btn" onClick={onShop} aria-label="Münzglas: Deko kaufen">
            <CoinJar coins={coins} />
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

/** Platz in der Schlange: vorne gross, hinten kleiner und weiter weg */
const SLOTS = [
  // vorne: direkt am Fenster, unten vom Tresen angeschnitten
  { x: 44, y: -26, size: 210 },
  // dahinter die Schlange: jeder etwas kleiner, weiter hinten, schaut seitlich hervor
  { x: 73, y: 3, size: 124 },
  { x: 88, y: 10, size: 100 },
  { x: 98, y: 15, size: 84 },
  { x: 106, y: 19, size: 70 },
]
const MAX_VISIBLE = SLOTS.length;

export function slotOf(i: number) {
  return SLOTS[Math.max(0, Math.min(i, SLOTS.length - 1))];
}

function Crowd({ queue, now, hideFront, selected, onSelect }: {
  queue: Task[];
  now: number;
  hideFront: boolean;
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  const visible = queue.slice(0, MAX_VISIBLE);
  return (
    <div className="crowd">
      {visible.map((t, i) => {
        if (i === 0 && hideFront) return null;
        const c = customerOf(t.customerId);
        const m = mood(t, now);
        const slot = slotOf(i);
        return (
          <button
            key={t.id}
            className={`figure mood-${m}${i === 0 ? ' is-front' : ''}${selected === t.id ? ' is-selected' : ''}`}
            style={{ left: `${slot.x}%`, bottom: `${slot.y}%`, height: slot.size, zIndex: 10 - i }}
            onClick={() => onSelect(t.id)}
            aria-label={`${c.name}: ${t.title}`}
          >
            <Animal id={t.customerId} className="animal figure-emoji" />
          </button>
        );
      })}
    </div>
  );
}

function Bubble({ task, now, photos, arrowX, onOpen, onClose }: {
  task: Task;
  now: number;
  photos: number;
  arrowX: number;
  onOpen: () => void;
  onClose: () => void;
}) {
  const c = customerOf(task.customerId);
  const m = mood(task, now);
  const gist = gistOf(task);
  return (
    <div className="bubble pop" style={{ ['--arrow-x' as string]: `${Math.min(88, Math.max(12, arrowX))}%` }}>
      <button className="bubble-close" onClick={onClose} aria-label="Schließen">
        ×
      </button>
      <button className="bubble-body" onClick={onOpen}>
        <span className="bubble-name">
          {c.emoji} {c.name}
        </span>
        <p>{speechLine(task, now)}</p>
        {gist && <p className="bubble-gist">{gist}</p>}
        <span className="bubble-meta">
          <span className="tag">
            {theme.kindIcons[task.kind]} {theme.kindLabels[task.kind]}
          </span>
          <span className={`tag due mood-${m}`}>{formatDue(task.dueAt, now)}</span>
          {task.amount !== undefined && <span className="tag">{formatEuro(task.amount)}</span>}
          {photos > 0 && <span className="tag">📷 {photos}</span>}
        </span>
        <PatienceBar task={task} now={now} />
        <span className="bubble-more">Details ›</span>
      </button>
    </div>
  );
}

/** Gekaufte Deko an ihrem Platz: haengend unter dem Dach, Toepfe auf der Fensterbank, grosse Pflanze im Fenster */
function DecoLayer({ placed, where }: { placed: PlacedDeco[]; where: DecoKind }) {
  const mine = placed.filter((p) => itemOf(p.itemId)?.kind === where);
  if (!mine.length) return null;
  return (
    <div className={`deco-layer deco-${where}`} aria-hidden="true">
      {mine.map((p) => (
        <DecoArt key={p.id} id={p.itemId} className={`deco-item slot-${p.slot}`} />
      ))}
    </div>
  );
}
