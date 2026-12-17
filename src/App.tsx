import { useLiveQuery } from 'dexie-react-hooks';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { db } from './data/db';
import {
  completeTask,
  createTask,
  deleteTask,
  pinTask,
  recallTask,
  reopenTask,
  snoozeTask,
  updateTask,
  wakeReturned,
} from './data/tasks';
import { DAY, isWaiting, sortQueue } from './domain/logic';
import type { Task, TaskDraft } from './domain/types';
import { addPhotos, type PendingPhoto } from './data/photos';
import { PhotoPicker, PhotoStrip } from './photo/PhotoStrip';
import { RedactEditor, type RedactResult } from './photo/RedactEditor';
import { mergeExtractions, type Extraction } from './domain/extract';
import { addCustomSeries, addSeries, deleteSeries, syncSeries } from './data/series';
import { muell2027 } from './data/plans/muell-2027';
import { AddSeriesSheet, SeriesSheet } from './ui/SeriesSheet';
import { useSettings } from './data/settings';
import { SettingsSheet } from './ui/SettingsSheet';
import { customerOf, pickStable, setTheme, theme } from './theme';
import { ThemeSheet } from './ui/ThemeSheet';
import { CafeScreen, type LeaveEffect } from './ui/CafeScreen';
import { CustomerSheet } from './ui/CustomerSheet';
import { JungleScreen } from './ui/JungleScreen';
import { KasseScreen } from './ui/KasseScreen';
import { Sheet } from './ui/Sheet';
import { SnoozeSheet } from './ui/SnoozeSheet';
import { TaskForm } from './ui/TaskForm';
import { CalendarSheet, buildEntries } from './ui/CalendarSheet';
import { DecoShop } from './ui/DecoShop';
import { WaitingSheet } from './ui/WaitingSheet';
import { arrange, freePlace, placesFor, thingsOf, type Fixture } from './domain/deco';
import { moveDeco, removeDeco } from './data/deco';

type Tab = 'cafe' | 'dschungel' | 'kasse';
type SheetState =
  | { type: 'new' }
  | { type: 'edit'; id: string }
  | { type: 'detail'; id: string }
  | { type: 'snooze'; id: string }
  | { type: 'series'; id: string }
  | { type: 'addSeries' }
  | { type: 'settings' }
  | { type: 'calendar' }
  | { type: 'shop' }
  | { type: 'waiting' }
  | { type: 'theme' }
  | null;

type PhotoTarget = { kind: 'new' } | { kind: 'newPage' } | { kind: 'task'; taskId: string };

interface NewCustomer {
  /** Fotos mit ihrer jeweiligen Auswertung (undefined = ohne Texterkennung) */
  photos: (PendingPhoto & { key: string; extraction?: Extraction })[];
  formKey: number;
}

const emptyNew = (): NewCustomer => ({ photos: [], formKey: Date.now() });

/** Aktuelle Zeit, alle 30 s aktualisiert – Geduld und Rueckkehr haengen davon ab. */
function useNow(intervalMs = 30_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = window.setInterval(tick, intervalMs);
    const onVisible = () => document.visibilityState === 'visible' && tick();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [intervalMs]);
  return now;
}

export default function App() {
  const now = useNow();
  const [tab, setTab] = useState<Tab>('cafe');
  const [sheet, setSheet] = useState<SheetState>(null);
  const [settings, updateSettings] = useSettings();
  // gewaehlten Laden fuer dieses Rendern setzen (alle Bausteine lesen `theme`)
  setTheme(settings.theme);
  useEffect(() => {
    document.body.style.background = theme.colors['--c-bg'];
  }, [settings.theme]);
  const [effect, setEffect] = useState<LeaveEffect | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const effectTimer = useRef<number | undefined>(undefined);
  const toastTimer = useRef<number | undefined>(undefined);

  const [photoJob, setPhotoJob] = useState<{ file: File; target: PhotoTarget } | null>(null);
  const [newCustomer, setNewCustomer] = useState<NewCustomer>(emptyNew);

  const tasks = useLiveQuery(() => db.tasks.toArray(), []);
  const seriesList = useLiveQuery(() => db.series.toArray(), []) ?? [];
  const deco = useLiveQuery(() => db.deco.toArray(), []) ?? [];
  const photoTaskIds = useLiveQuery(() => db.photos.orderBy('taskId').keys(), []);
  const photoCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const id of photoTaskIds ?? []) m.set(String(id), (m.get(String(id)) ?? 0) + 1);
    return m;
  }, [photoTaskIds]);

  // Zurueckkehrende Kunden wieder in die Schlange stellen, Stammkunden anstellen
  useEffect(() => {
    (async () => {
      const n = await wakeReturned(now);
      const { arrived, last } = await syncSeries(now);
      if (arrived > 0 && last) {
        const c = customerOf(last.customerId);
        showToast(arrived > 1 ? `🛎 ${arrived} Stammkunden sind da!` : `${c.emoji} ${c.name} ist da: ${last.title}`);
      }
      else if (n > 0) showToast(n === 1 ? `🐾 Ein Kunde ist ${theme.awayPlace.replace(/^im /, 'aus dem ').replace(/^in der /, 'aus der ')} zurück!` : `🐾 ${n} Kunden sind zurück!`);
    })();
  }, [now]);

  const { queue, away, done } = useMemo(() => {
    const all = tasks ?? [];
    return {
      queue: sortQueue(all.filter((t) => isWaiting(t, now))),
      away: all
        .filter((t) => t.status === 'weg' && !isWaiting(t, now))
        .sort((a, b) => (a.snoozedUntil ?? 0) - (b.snoozedUntil ?? 0)),
      done: all.filter((t) => t.status === 'erledigt'),
    };
  }, [tasks, now]);

  // Fuer den Tischkalender: Ueberfaelliges und Termine der naechsten 7 Tage
  const soon = useMemo(
    () => buildEntries(tasks ?? [], seriesList, now).filter((e) => e.overdue || (e.ts > now && e.ts < now + 7 * DAY)).length,
    [tasks, seriesList, now],
  );

  const earned = done.reduce((s, t) => s + (t.coinsEarned ?? 0), 0);
  // Im Glas: verdient minus fuer Deko ausgegeben
  const coins = earned - deco.reduce((s, d) => s + d.price, 0);

  // Einrichtung: was steht wo
  const [editing, setEditing] = useState(false);
  const [focus, setFocus] = useState<{ id: string; key: number }>();
  const places = useMemo(() => placesFor(settings.buttonSide), [settings.buttonSide]);
  const arrangement = useMemo(() => arrange(thingsOf(deco, settings.layout), places), [deco, settings.layout, places]);

  /** Teil auf einen Platz stellen; steht dort schon etwas, tauschen beide */
  const moveThing = async (key: string, to: string) => {
    const from = [...arrangement].find(([, k]) => k === key)?.[0];
    const other = arrangement.get(to);
    const layout = { ...settings.layout };
    const put = async (k: string, place: string) => {
      if (k.startsWith('x:')) layout[k.slice(2) as Fixture] = place;
      else await moveDeco(k.slice(2), place);
    };
    // alle festen Teile mit ihrem aktuellen Platz merken, damit nichts verrutscht
    for (const [p, k] of arrangement) if (k.startsWith('x:')) layout[k.slice(2) as Fixture] = p;
    await put(key, to);
    if (other && from) await put(other, from);
    updateSettings({ layout });
  };

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const playEffect = (e: Omit<LeaveEffect, 'key'>) => {
    setEffect({ ...e, key: Date.now() });
    window.clearTimeout(effectTimer.current);
    effectTimer.current = window.setTimeout(() => setEffect(null), 1300);
  };

  const byId = (id: string) => tasks?.find((t) => t.id === id);

  const serve = async (t: Task) => {
    setSheet(null);
    setTab('cafe');
    const r = await completeTask(t.id);
    if (r) {
      playEffect({
        kind: 'served',
        customerId: t.customerId,
        line: pickStable(theme.servedLines, t.id),
        coins: r.total,
        tip: r.tip,
      });
      navigator.vibrate?.(30);
    }
  };

  const snooze = async (t: Task, until: number) => {
    setSheet(null);
    const wasFront = queue[0]?.id === t.id;
    await snoozeTask(t.id, until);
    if (wasFront && tab === 'cafe') {
      playEffect({ kind: 'snoozed', customerId: t.customerId, line: pickStable(theme.snoozedLines, t.id) });
    } else {
      showToast(theme.away.toast);
    }
  };

  const submitNew = async (d: TaskDraft) => {
    const photos = newCustomer.photos;
    setSheet(null);
    setTab('cafe');
    const task = await createTask(d, photos.length ? 'photo' : 'manual');
    if (photos.length) await addPhotos(task.id, photos.map(({ blob, width, height }) => ({ blob, width, height })));
    setNewCustomer(emptyNew());
    showToast('🚪 Ein neuer Kunde stellt sich an!');
  };

  const onPhotoDone = async ({ photo, extraction }: RedactResult) => {
    const job = photoJob;
    setPhotoJob(null);
    if (!job) return;
    const item = { ...photo, key: `${Date.now()}`, extraction };
    if (job.target.kind === 'task') {
      await addPhotos(job.target.taskId, [photo]);
      showToast('📷 Foto hinzugefügt');
    } else if (job.target.kind === 'new') {
      setNewCustomer({ photos: [item], formKey: Date.now() });
      setSheet({ type: 'new' });
    } else {
      setNewCustomer((n) => ({ ...n, photos: [...n.photos, item] }));
    }
  };

  // Bei jeder Aenderung der Fotos (neu, geloescht) neu auswerten
  const autoFill = useMemo(() => mergeExtractions(newCustomer.photos.map((p) => p.extraction)), [newCustomer.photos]);

  const newPhotoTop = (
    <div className="photo-section">
      {newCustomer.photos.length > 0 && autoFill && (
        <p className="found">🔍 Erkannt: {autoFill.found.join(' · ')}. Bitte kurz prüfen.</p>
      )}
      {newCustomer.photos.length > 0 && !autoFill && (
        <p className="found">Auf dem Foto wurde kein Text erkannt – bitte kurz eintippen.</p>
      )}
      <PhotoStrip
        photos={newCustomer.photos.map((p) => ({ key: p.key, blob: p.blob }))}
        onDelete={(key) => setNewCustomer((n) => ({ ...n, photos: n.photos.filter((p) => p.key !== key) }))}
      />
      <div className="photo-head">
        <span className="muted small">
          {newCustomer.photos.length ? 'Weitere Seite?' : 'Brief abfotografieren statt tippen:'}
        </span>
        <PhotoPicker onPick={(file) => setPhotoJob({ file, target: { kind: 'newPage' } })} compact />
      </div>
    </div>
  );

  const submitEdit = async (id: string, d: TaskDraft) => {
    await updateTask(id, d);
    setSheet({ type: 'detail', id });
  };

  const sheetTask = sheet && 'id' in sheet ? byId(sheet.id) : undefined;
  const sheetSeries = sheet?.type === 'series' ? seriesList.find((x) => x.id === sheet.id) : undefined;

  return (
    <div className={`app scene-${theme.scene}${settings.motion ? '' : ' no-motion'}`} style={theme.colors as CSSProperties}>
      <div className="deco" aria-hidden="true">
        {theme.decorations.map((d, i) => (
          <span key={i} className={`deco-${i}`}>
            {d}
          </span>
        ))}
      </div>

      <header className="topbar">
        <button className="sign" onClick={() => setSheet({ type: 'theme' })} aria-label={`${theme.shopName} – anderen Laden wählen`}>
          <span className="sign-name">
            {theme.signIcon} {theme.shopName}
          </span>
          <span className="sign-more" aria-hidden="true">▾</span>
        </button>
        <div className="topbar-right">
          {tab === 'cafe' && (
            <button
              className={`gear${editing ? ' on' : ''}`}
              onClick={() => setEditing((e) => !e)}
              aria-label="Laden einrichten"
            >
              🛠
            </button>
          )}
          <button className="gear" onClick={() => setSheet({ type: 'settings' })} aria-label="Einstellungen">
            ⚙️
          </button>
        </div>
      </header>

      <main className="main">
        {tasks === undefined ? (
          <p className="muted center">Lade…</p>
        ) : tab === 'cafe' ? (
          <CafeScreen
            queue={queue}
            now={now}
            effect={effect}
            onServe={serve}
            onSnooze={(t) => setSheet({ type: 'snooze', id: t.id })}
            onOpen={(t) => setSheet({ type: 'detail', id: t.id })}
            onNew={() => {
              setNewCustomer(emptyNew());
              setSheet({ type: 'new' });
            }}
            onCamera={(file) => setPhotoJob({ file, target: { kind: 'new' } })}
            photoCounts={photoCounts}
            onCalendar={() => setSheet({ type: 'calendar' })}
            soon={soon}
            coins={coins}
            deco={deco}
            onShop={() => setSheet({ type: 'shop' })}
            onWaiting={() => setSheet({ type: 'waiting' })}
            focus={focus}
            buttonSide={settings.buttonSide}
            places={places}
            arrangement={arrangement}
            editing={editing}
            onMove={moveThing}
            onMoveButtons={(side) => updateSettings({ buttonSide: side })}
            onRemoveDeco={async (id) => {
              const d = deco.find((x) => x.id === id);
              await removeDeco(id);
              if (d) showToast(`🧺 Weggeräumt – ${d.price} 🪙 zurück ins Glas`);
            }}
            onEditDone={() => setEditing(false)}
          />
        ) : tab === 'dschungel' ? (
          <JungleScreen
            away={away}
            series={seriesList}
            onOpenSeries={(x) => setSheet({ type: 'series', id: x.id })}
            onAddSeries={() => setSheet({ type: 'addSeries' })}
            now={now}
            onOpen={(t) => setSheet({ type: 'detail', id: t.id })}
            onRecall={async (t) => {
              await recallTask(t.id);
              showToast('↩ Kunde stellt sich wieder an');
            }}
          />
        ) : (
          <KasseScreen
            done={done}
            now={now}
            onReopen={async (t) => {
              await reopenTask(t.id);
              showToast('↩ Wieder in der Schlange');
            }}
          />
        )}
      </main>

      <nav className="tabbar">
        <TabButton active={tab === 'cafe'} onClick={() => setTab('cafe')} icon={theme.shopTab.icon} label={theme.shopTab.label} badge={queue.length} />
        <TabButton
          active={tab === 'dschungel'}
          onClick={() => setTab('dschungel')}
          icon={theme.away.tabIcon}
          label={theme.away.tab}
          badge={away.length}
        />
        <TabButton active={tab === 'kasse'} onClick={() => setTab('kasse')} icon="💰" label="Kasse" />
      </nav>

      {toast && <div className="toast">{toast}</div>}

      {sheet?.type === 'new' && (
        <Sheet title="Neuer Kunde" onClose={() => setSheet(null)}>
          <TaskForm
            key={newCustomer.formKey}
            auto={autoFill?.draft}
            top={newPhotoTop}
            onSubmit={submitNew}
          />
        </Sheet>
      )}
      {sheet?.type === 'edit' && sheetTask && (
        <Sheet title="Bearbeiten" onClose={() => setSheet({ type: 'detail', id: sheetTask.id })}>
          <TaskForm initial={sheetTask} isEdit onSubmit={(d) => submitEdit(sheetTask.id, d)} />
        </Sheet>
      )}
      {sheet?.type === 'detail' && sheetTask && (
        <Sheet title="Kunde" onClose={() => setSheet(null)}>
          <CustomerSheet
            task={sheetTask}
            now={now}
            isFront={queue[0]?.id === sheetTask.id}
            onServe={() => serve(sheetTask)}
            onSnooze={() => setSheet({ type: 'snooze', id: sheetTask.id })}
            onPin={async () => {
              await pinTask(sheetTask.id);
              setSheet(null);
              setTab('cafe');
            }}
            onRecall={async () => {
              await recallTask(sheetTask.id);
              setSheet(null);
              showToast('↩ Kunde stellt sich wieder an');
            }}
            onEdit={() => setSheet({ type: 'edit', id: sheetTask.id })}
            onAddPhoto={(file) => setPhotoJob({ file, target: { kind: 'task', taskId: sheetTask.id } })}
            onDelete={async () => {
              await deleteTask(sheetTask.id);
              setSheet(null);
              showToast('🗑 Gelöscht');
            }}
          />
        </Sheet>
      )}
      {sheet?.type === 'shop' && (
        <Sheet title="Deko für den Laden" onClose={() => setSheet(null)}>
          <DecoShop
            balance={coins}
            placed={deco}
            freeFor={(zones) => freePlace(zones, arrangement, places)}
            onDone={(msg) => {
              setSheet(null);
              showToast(msg);
            }}
            onArrange={() => {
              setSheet(null);
              setTab('cafe');
              setEditing(true);
            }}
          />
        </Sheet>
      )}
      {sheet?.type === 'theme' && (
        <Sheet title="Laden wählen" onClose={() => setSheet(null)}>
          <ThemeSheet
            current={theme.id}
            now={now}
            onPick={(id) => {
              updateSettings({ theme: id });
              setSheet(null);
              const t = setTheme(id);
              showToast(`${t.signIcon} Willkommen ${t.shopIn}!`);
            }}
          />
        </Sheet>
      )}
      {sheet?.type === 'waiting' && (
        <Sheet title={`Wer wartet? (${queue.length})`} onClose={() => setSheet(null)}>
          <WaitingSheet
            queue={queue}
            now={now}
            onOpen={(t) => setSheet({ type: 'detail', id: t.id })}
            onPick={async (t) => {
              if (queue[0]?.id !== t.id) await pinTask(t.id);
              setSheet(null);
              setFocus({ id: t.id, key: Date.now() });
            }}
          />
        </Sheet>
      )}
      {sheet?.type === 'calendar' && (
        <Sheet title="Kalender" onClose={() => setSheet(null)}>
          <CalendarSheet
            tasks={tasks ?? []}
            series={seriesList}
            now={now}
            onOpenTask={(id) => setSheet({ type: 'detail', id })}
            onOpenSeries={(id) => setSheet({ type: 'series', id })}
          />
        </Sheet>
      )}
      {sheet?.type === 'settings' && (
        <Sheet title="Einstellungen" onClose={() => setSheet(null)}>
          <SettingsSheet settings={settings} onChange={updateSettings} />
        </Sheet>
      )}
      {sheetSeries && (
        <Sheet title="Stammkunde" onClose={() => setSheet(null)}>
          <SeriesSheet
            series={sheetSeries}
            now={now}
            onDelete={async () => {
              await deleteSeries(sheetSeries.id);
              setSheet(null);
              showToast('🗑 Stammkunde entfernt');
            }}
          />
        </Sheet>
      )}
      {sheet?.type === 'addSeries' && (
        <Sheet title="Stammkunde hinzufügen" onClose={() => setSheet(null)}>
          <AddSeriesSheet
            now={now}
            onCreate={async (n) => {
              const s = await addCustomSeries(n);
              await syncSeries(Date.now());
              setSheet({ type: 'series', id: s.id });
              showToast(`${customerOf(s.customerId).emoji} „${n.title}“ ist jetzt Stammkunde!`);
            }}
            onPickPlan={async () => {
              const s = await addSeries(muell2027.name, muell2027.occurrences);
              await syncSeries(Date.now());
              setSheet({ type: 'series', id: s.id });
              showToast(`${theme.regular.emoji} ${theme.regular.name} ist jetzt Stammkunde!`);
            }}
          />
        </Sheet>
      )}
      {photoJob && (
        <RedactEditor
          file={photoJob.file}
          wantText={photoJob.target.kind !== 'task'}
          onDone={onPhotoDone}
          onCancel={() => setPhotoJob(null)}
        />
      )}
      {sheet?.type === 'snooze' && sheetTask && (
        <Sheet title="Wegschicken – bis wann?" onClose={() => setSheet(null)}>
          <SnoozeSheet task={sheetTask} now={Date.now()} onPick={(until) => snooze(sheetTask, until)} />
        </Sheet>
      )}
    </div>
  );
}

function TabButton(props: { active: boolean; onClick: () => void; icon: string; label: string; badge?: number }) {
  return (
    <button className={`tab ${props.active ? 'active' : ''}`} onClick={props.onClick}>
      <span className="tab-icon">
        {props.icon}
        {props.badge ? <span className="badge">{props.badge}</span> : null}
      </span>
      <span className="tab-label">{props.label}</span>
    </button>
  );
}
