import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { mood, reward } from '../domain/logic';
import { formatDue, formatEuro } from '../domain/format';
import type { Task } from '../domain/types';
import { customerOf, fill, pickStable, theme } from '../theme';
import type { Scene } from '../theme/types';
import { PatienceBar } from './PatienceBar';
import { BeachView } from './scene/BeachView';
import { BarnFront, CafeFront, PalmRoof } from './scene/Roof';
import { FarmView } from './scene/FarmView';
import { PixelRoof, PixelView } from './scene/PixelShop';
import { pixelTable, pixelWall } from './scene/pixel';
import { CityView } from './scene/CityView';
import { phaseAt } from './scene/daytime';
import { CoinJar } from './scene/CoinJar';
import { DeskCalendar } from './scene/DeskCalendar';
import { Animal, headBoxOf } from './scene/Animal';
import { DecoArt } from './scene/DecoArt';
import { FIXTURES, itemOf, type Fixture, type Place, type PlacedDeco, type Zone } from '../domain/deco';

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
  /** Stammkunde mit Vertrag? liefert die Serien-ID */
  cancelable: (t: Task) => string | undefined;
  onCancelAbo: (seriesId: string) => void;
  onNew: () => void;
  onCamera: (file: File) => void;
  photoCounts: Map<string, number>;
  onCalendar: () => void;
  /** Termine in den naechsten 7 Tagen (fuer den Kalender) */
  soon: number;
  coins: number;
  deco: PlacedDeco[];
  onShop: () => void;
  /** Zettel antippen: Liste aller Wartenden */
  onWaiting: () => void;
  onStats: () => void;
  /** Briefkasten fuer E-Mails (Post-Tag) */
  onMail: () => void;
  mailCount: number;
  /** Sonntag: Wochenrueckblick wartet (roter Punkt am Zettel) */
  statsBadge?: boolean;
  /** Helfer-Kunden (Wochen-Kunde, Abo-Check) sprechen anders */
  special?: (t: Task) => Special | undefined;
  /** Diesen Kunden ans Fenster holen und seine Sprechblase zeigen */
  focus?: { id: string; key: number };
  /** Tutorial: Sprechblase des vordersten Kunden offen halten */
  autoSelect?: boolean;
  buttonSide: 'right' | 'left';
  /** Einrichten-Modus */
  places: Place[];
  arrangement: Map<string, string>;
  editing: boolean;
  onMove: (thing: string, to: string) => void;
  onMoveButtons: (side: 'left' | 'right') => void;
  onRemoveDeco: (id: string) => void;
  onEditDone: () => void;
}

/** Lockt mit Trinkgeld: wer frueh bedient, bekommt mehr */
function tipHint(task: Task, now: number): string | undefined {
  if (task.source.startsWith('tutorial')) return undefined;
  const r = reward(task, now);
  const m = mood(task, now);
  if (m === 'grummelig') return `😤 Zu spät – nur noch ${r.total} ${theme.currency.emoji}. Aber besser als nie!`;
  if (r.tip > 0) return `${m === 'entspannt' ? '😊' : '🙂'} Jetzt bedienen: +${r.tip} ${theme.currency.emoji} Trinkgeld`;
  return undefined;
}

export interface Special {
  speech: ReactNode;
  serveLabel: string;
}

/** Kernaussage des Briefs (erste Zeile der Zusammenfassung), falls vorhanden */
export function gistOf(task: Task): string | undefined {
  const first = task.note?.split('\n')[0].trim();
  if (!first || first.replace(/^📌\s*/, '') === task.title) return undefined;
  return first.startsWith('📌') ? first : undefined;
}

export function speechLine(task: Task, now: number): string {
  if (task.seriesKey && task.dueAt && /^Garantie für .+ läuft am /.test(task.title)) {
    const day = (t: number) => new Date(new Date(t).toDateString()).getTime();
    const days = Math.max(0, Math.round((day(task.dueAt) - day(now)) / 86_400_000));
    const when = days <= 0 ? 'heute' : days === 1 ? 'morgen' : `in ${days} Tagen`;
    return `Achtung, deine Garantie läuft ${when} aus! ${task.title}. Falls etwas kaputt ist: jetzt reklamieren, die Quittung hab ich dabei.`;
  }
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

/** Name eines Teils im Laden, fuer die Einrichten-Leiste */
function thingName(key: string, deco: PlacedDeco[]): string {
  if (key === 'knoepfe') return 'Knöpfe ＋ 📷';
  if (key.startsWith('x:')) return FIXTURES[key.slice(2) as Fixture].name;
  const d = deco.find((x) => `d:${x.id}` === key);
  return d ? (itemOf(d.itemId)?.name ?? 'Deko') : 'Deko';
}

function zonesOf(key: string, deco: PlacedDeco[]): Zone[] {
  if (key.startsWith('x:')) return FIXTURES[key.slice(2) as Fixture].zones;
  const d = deco.find((x) => `d:${x.id}` === key);
  return d ? (itemOf(d.itemId)?.zones ?? []) : [];
}

export function CafeScreen(props: Props) {
  const {
    queue, now, effect, onServe, onSnooze, onOpen, cancelable, onCancelAbo, onNew, onCamera, photoCounts, onCalendar, soon, coins, deco,
    onShop, onWaiting, onStats, onMail, mailCount, statsBadge, special, focus, autoSelect, buttonSide, places, arrangement, editing, onMove, onMoveButtons, onRemoveDeco, onEditDone,
  } = props;
  const [front, ...rest] = queue;
  const phase = phaseAt(new Date(now));
  // Sprechblase erst nach Antippen einer Figur
  const [selected, setSelected] = useState<string | null>(null);
  const selectedTask = queue.find((t) => t.id === selected);
  // Einrichten: angetipptes Teil
  const [picked, setPicked] = useState<string | null>(null);
  // Bei wenig Platz wird das Fenster kleiner: Figuren im gleichen Verhaeltnis mitverkleinern (--k = 1 bei voller Hoehe)
  const innerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = innerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => el.style.setProperty('--k', String(Math.min(1.3, el.clientHeight / FULL_WINDOW_H))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (focus) setSelected(focus.id);
  }, [focus]);
  useEffect(() => {
    if (autoSelect && front && !selectedTask) setSelected(front.id);
  }, [autoSelect, front, selectedTask]);
  useEffect(() => {
    if (!editing) setPicked(null);
    else setSelected(null);
  }, [editing]);

  const zoneOf = new Map(places.map((p) => [p.id, p.zone]));
  const placeOfThing = new Map([...arrangement].map(([p, k]) => [k, p]));
  const pickedZones = picked && picked !== 'knoepfe' ? zonesOf(picked, deco) : [];

  /** Darf das angetippte Teil auf diesen Platz? (frei, oder Tausch passt) */
  function canDrop(placeId: string): boolean {
    if (!picked || picked === 'knoepfe') return false;
    const z = zoneOf.get(placeId)!;
    if (!pickedZones.includes(z)) return false;
    const other = arrangement.get(placeId);
    if (!other) return true;
    if (other === picked) return false;
    const from = placeOfThing.get(picked);
    return !!from && zonesOf(other, deco).includes(zoneOf.get(from)!);
  }

  function tapPlace(placeId: string) {
    const here = arrangement.get(placeId);
    if (picked && canDrop(placeId)) {
      onMove(picked, placeId);
      setPicked(null);
    } else if (here) {
      setPicked(here === picked ? null : here);
    } else if (!picked) {
      onShop();
    } else {
      setPicked(null);
    }
  }

  function renderThing(key: string, zone: Zone): ReactNode {
    if (key === 'x:kalender')
      return (
        <button className="desk-cal" onClick={onCalendar} aria-label="Kalender öffnen">
          <DeskCalendar now={now} wall={zone === 'wand'} />
          {soon > 0 && <span className="desk-cal-badge">{soon}</span>}
        </button>
      );
    if (key === 'x:glas')
      return (
        <button className="jar-btn" onClick={onShop} aria-label="Münzglas: Deko kaufen">
          <CoinJar coins={coins} />
        </button>
      );
    if (key === 'x:notiz')
      return (
        <button className="stats-note" onClick={onStats} aria-label="Statistik-Zettel: Ausgaben und Abos zusammengerechnet" data-testid="stats-note">
          <span className="sn-rings" />
          <span className="sn-bars">
            <i style={{ height: '45%' }} />
            <i style={{ height: '80%' }} />
            <i style={{ height: '30%' }} />
            <i style={{ height: '60%' }} />
          </span>
          <span className="sn-label">Zahlen</span>
          {statsBadge && <span className="desk-cal-badge sn-badge">!</span>}
        </button>
      );
    if (key === 'x:zettel')
      return (
        <button className="note-slip" onClick={onWaiting} aria-label={`${queue.length} Kunden warten – Liste öffnen`}>
          <span className="note-big">{rest.length}</span>
          <span>{rest.length === 1 ? 'wartet noch' : 'warten noch'}</span>
        </button>
      );
    const d = deco.find((x) => `d:${x.id}` === key);
    const item = d && itemOf(d.itemId);
    if (!d || !item) return null;
    return <DecoArt id={d.itemId} className={`deco-item k-${item.kind} i-${item.id}`} />;
  }

  function place(id: string) {
    const zone = zoneOf.get(id);
    if (!zone) return null;
    const key = arrangement.get(id);
    const cls = ['place', `p-${id}`, `z-${zone}`, key ? 'filled' : 'empty'];
    if (editing) {
      if (picked && key === picked) cls.push('is-picked');
      else if (canDrop(id)) cls.push('can-drop');
    }
    return (
      <div
        key={id}
        className={cls.join(' ')}
        data-place={id}
        onClickCapture={
          editing
            ? (e) => {
                e.preventDefault();
                e.stopPropagation();
                tapPlace(id);
              }
            : undefined
        }
      >
        {key && renderThing(key, zone)}
        {editing && !key && <span className="place-plus">{picked ? '' : '+'}</span>}
      </div>
    );
  }

  const wallIds = (side: 'l' | 'r') => places.filter((p) => p.id.startsWith(`w${side}`)).map((p) => p.id);

  const rail = (
    <div
      className={`side-rail${editing && picked === 'knoepfe' ? ' is-picked' : ''}`}
      onClickCapture={
        editing
          ? (e) => {
              e.preventDefault();
              e.stopPropagation();
              setPicked((p) => (p === 'knoepfe' ? null : 'knoepfe'));
            }
          : undefined
      }
    >
      <button className="round-btn mail" onClick={onMail} aria-label={`Briefkasten für E-Mails${mailCount ? ` (${mailCount})` : ''}`} data-testid="mail-btn">
        📬
        {mailCount > 0 && <span className="desk-cal-badge mail-badge">{mailCount}</span>}
      </button>
      <label className="round-btn cam" aria-label="Kunden per Foto anlegen">
        📷
        <input
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          disabled={editing}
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
  );

  function wall(side: 'l' | 'r') {
    const hasRail = (side === 'l') === (buttonSide === 'left');
    return (
      <div className={`wall wall-${side}`}>
        {wallIds(side).map((id) => place(id))}
        {hasRail && rail}
        {!hasRail && editing && picked === 'knoepfe' && (
          <button className="rail-target" onClick={() => { onMoveButtons(side === 'l' ? 'left' : 'right'); setPicked(null); }}>
            Knöpfe hierher
          </button>
        )}
      </div>
    );
  }

  const pickedDeco = picked?.startsWith('d:') ? deco.find((x) => `d:${x.id}` === picked) : undefined;

  return (
    <div
      className={`cafe${editing ? ' editing' : ''}`}
      style={
        theme.scene === 'cyber'
          ? ({ '--px-wall': `url(${pixelWall()})`, '--px-table': `url(${pixelTable()})` } as CSSProperties)
          : undefined
      }
    >
      {editing && (
        <div className="edit-bar" role="status">
          <span className="edit-text">
            {picked ? (
              <>
                Wohin mit <strong>{thingName(picked, deco)}</strong>?{' '}
                {picked === 'knoepfe' ? 'Tippe auf die andere Wand.' : 'Tippe einen grünen Platz an.'}
              </>
            ) : (
              <>🛠 Tippe an, was du umstellen willst. Leere Plätze (+) öffnen den Deko-Laden.</>
            )}
          </span>
          <span className="edit-actions">
            {pickedDeco && (
              <button className="btn btn-ghost small" onClick={() => { onRemoveDeco(pickedDeco.id); setPicked(null); }}>
                Wegräumen +{pickedDeco.price} 🪙
              </button>
            )}
            <button className="btn btn-primary small" onClick={() => (picked ? setPicked(null) : onEditDone())}>
              {picked ? 'Abbrechen' : 'Fertig'}
            </button>
          </span>
        </div>
      )}
      <div className="shop-window">
        {theme.scene === 'cyber' ? (
          <PixelRoof />
        ) : theme.scene === 'city' ? (
          <CafeFront name={theme.shopName} />
        ) : theme.scene === 'farm' ? (
          <BarnFront name={theme.shopName} />
        ) : (
          <PalmRoof />
        )}
        <div className="zone-decke">
          {['c1', 'c2', 'c3', 'c4'].map((id) => place(id))}
        </div>
        <div className="window-body">
          {wall('l')}
          <div ref={innerRef} className={`window-inner phase-${phase}`}>
            <WindowView phase={phase} />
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
                onSelect={(id) => !editing && setSelected((cur) => (cur === id ? null : id))}
              />
            ) : (
              !effect && (
                <div className="hang-sign" role="status">
                  <span className="hang-small">{theme.emptyQueue.text}</span>
                  <strong>{theme.emptyQueue.titles[phase]}</strong>
                </div>
              )
            )}
            {selectedTask && !effect && !editing && (
              <Bubble
                key={selectedTask.id}
                task={selectedTask}
                now={now}
                photos={photoCounts.get(selectedTask.id) ?? 0}
                arrowX={slotOf(queue.indexOf(selectedTask)).x}
                onOpen={() => onOpen(selectedTask)}
                onServe={() => onServe(selectedTask)}
                onSnooze={() => onSnooze(selectedTask)}
                onCancelAbo={cancelable(selectedTask) ? () => onCancelAbo(cancelable(selectedTask)!) : undefined}
                special={special?.(selectedTask)}
                onClose={() => setSelected(null)}
              />
            )}
          </div>
          {wall('r')}
          {/* Fensterbank: grosse Pflanzen links und rechts, in der Mitte (vor dem Kunden) nur kleine */}
          <div className="sill-row">
            {['f1', 's1', 's2', 's3', 'f2'].map((id) => place(id))}
          </div>
        </div>
        <div className="counter-pole" />
      </div>

      <section className="sales-table" aria-label="Verkaufstisch">
        <div className="table-items">
          {['t1', 't2', 't3', 't4'].map((id) => place(id))}
        </div>
      </section>
    </div>
  );
}

/** Aussicht passend zum gewaehlten Laden */
export function WindowView({ phase, scene = theme.scene }: { phase: ReturnType<typeof phaseAt>; scene?: Scene }) {
  if (scene === 'cyber') return <PixelView phase={phase} />;
  if (scene === 'city') return <CityView phase={phase} />;
  if (scene === 'farm') return <FarmView phase={phase} />;
  return <BeachView phase={phase} />;
}

/** Platz in der Schlange: vorne gross, hinten kleiner und weiter weg */
const SLOTS = [
  // vorne: in der Mitte zwischen den grossen Pflanzen, steht direkt am Fenster
  { x: 50, y: 2, size: 178 },
  // dahinter die Schlange: abwechselnd links und rechts hinter dem Vorderen, immer kleiner
  { x: 70, y: 9, size: 128 },
  { x: 31, y: 13, size: 106 },
  { x: 62, y: 17, size: 88 },
  { x: 40, y: 20, size: 74 },
];
const MAX_VISIBLE = SLOTS.length;

export function slotOf(i: number) {
  return SLOTS[Math.max(0, Math.min(i, SLOTS.length - 1))];
}

/** Neon-Bar: der vorderste Kunde steht direkt hinter der Scheibe – gross, Kopf oben im Fenster, Beine abgeschnitten */
const AT_WINDOW = 330;
/** Innenhoehe des Fensters bei vollem Platz (Masse der Figuren gelten dafuer) */
const FULL_WINDOW_H = 268;
const px = (n: number) => `calc(${n}px * var(--k, 1))`;
function frontAtWindow(customerId: string) {
  const [, headY] = headBoxOf(customerId);
  const scale = AT_WINDOW / 150;
  // Oberkante des Kopfes ~44px unter der Fensteroberkante
  return { left: '50%', height: px(AT_WINDOW), bottom: `calc(100% - ${px(Math.round(AT_WINDOW + 44 - (headY - 2) * scale))})`, zIndex: 12 };
}

/** Stimmungs-Zeichen direkt neben dem Kopf (Kopf-Box in Figur-Koordinaten 100x150) */
function emoteAt(customerId: string): CSSProperties {
  const [x, y, w] = headBoxOf(customerId);
  return { top: `${((y + w * 0.05) / 150) * 100}%`, left: `${Math.min(88, ((x + w * 0.85) / 100) * 100)}%`, right: 'auto' };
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
        const atWindow = i === 0 && theme.scene === 'cyber';
        return (
          <button
            key={t.id}
            className={`figure mood-${m}${i === 0 ? ' is-front' : ''}${selected === t.id ? ' is-selected' : ''}`}
            style={atWindow ? frontAtWindow(t.customerId) : { left: `${slot.x}%`, bottom: `${slot.y}%`, height: px(slot.size), zIndex: 10 - i }}
            onClick={() => onSelect(t.id)}
            aria-label={`${c.name}: ${t.title}`}
          >
            <Animal id={t.customerId} className="animal figure-emoji" />
            {(m === 'ungeduldig' || m === 'grummelig') && (
              <span className="mood-emote" style={emoteAt(t.customerId)} aria-hidden="true">
                {m === 'grummelig' ? '💢' : '⏰'}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function Bubble({ task, now, photos, arrowX, onOpen, onServe, onSnooze, onCancelAbo, onClose, special }: {
  special?: Special;
  task: Task;
  now: number;
  photos: number;
  arrowX: number;
  onOpen: () => void;
  onServe: () => void;
  onSnooze: () => void;
  onCancelAbo?: () => void;
  onClose: () => void;
}) {
  const c = customerOf(task.customerId);
  const m = mood(task, now);
  const gist = gistOf(task);
  return (
    <div className={`bubble pop${onCancelAbo ? ' has-abo' : ''}`} style={{ ['--arrow-x' as string]: `${Math.min(88, Math.max(12, arrowX))}%` }}>
      <button className="bubble-close" onClick={onClose} aria-label="Schließen">
        ×
      </button>
      <button className="bubble-body" onClick={onOpen}>
        <span className="bubble-name">
          {c.emoji} {c.name}
        </span>
        {special ? (
          <div className="bubble-special">{special.speech}</div>
        ) : (
          <>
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
        {tipHint(task, now) && <span className="bubble-tip">{tipHint(task, now)}</span>}
          </>
        )}
        <span className="bubble-more">Details ›</span>
      </button>
      <div className="bubble-actions">
        <button className="btn btn-serve" onClick={onServe}>
          {special?.serveLabel ?? '✓ Bedienen'}
        </button>
        <button className="btn btn-snooze" onClick={onSnooze}>
          <span className="btn-icon">{theme.away.icon}</span> Wegschicken
        </button>
      </div>
      {onCancelAbo && (
        <div className="bubble-foot">
          <button className="bubble-cancel" onClick={onCancelAbo}>
            ✂️ Abo kündigen
          </button>
        </div>
      )}
    </div>
  );
}

