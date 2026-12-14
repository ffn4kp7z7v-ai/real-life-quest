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
import { isWaiting, sortQueue } from './domain/logic';
import type { Task, TaskDraft } from './domain/types';
import { pickStable, theme } from './theme';
import { CafeScreen, type LeaveEffect } from './ui/CafeScreen';
import { CustomerSheet } from './ui/CustomerSheet';
import { JungleScreen } from './ui/JungleScreen';
import { KasseScreen } from './ui/KasseScreen';
import { Sheet } from './ui/Sheet';
import { SnoozeSheet } from './ui/SnoozeSheet';
import { TaskForm } from './ui/TaskForm';

type Tab = 'cafe' | 'dschungel' | 'kasse';
type SheetState =
  | { type: 'new' }
  | { type: 'edit'; id: string }
  | { type: 'detail'; id: string }
  | { type: 'snooze'; id: string }
  | null;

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
  const [effect, setEffect] = useState<LeaveEffect | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const effectTimer = useRef<number | undefined>(undefined);
  const toastTimer = useRef<number | undefined>(undefined);

  const tasks = useLiveQuery(() => db.tasks.toArray(), []);

  // Zurueckkehrende Kunden wieder in die Schlange stellen
  useEffect(() => {
    wakeReturned(now).then((n) => {
      if (n > 0) showToast(n === 1 ? '🐾 Ein Kunde ist aus dem Dschungel zurück!' : `🐾 ${n} Kunden sind zurück!`);
    });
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

  const coins = done.reduce((s, t) => s + (t.coinsEarned ?? 0), 0);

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
      showToast('🌿 Ab in den Dschungel!');
    }
  };

  const submitNew = async (d: TaskDraft) => {
    setSheet(null);
    setTab('cafe');
    await createTask(d);
    showToast('🚪 Ein neuer Kunde stellt sich an!');
  };

  const submitEdit = async (id: string, d: TaskDraft) => {
    await updateTask(id, d);
    setSheet({ type: 'detail', id });
  };

  const sheetTask = sheet && sheet.type !== 'new' ? byId(sheet.id) : undefined;

  return (
    <div className="app" style={theme.colors as CSSProperties}>
      <div className="deco" aria-hidden="true">
        {theme.decorations.map((d, i) => (
          <span key={i} className={`deco-${i}`}>
            {d}
          </span>
        ))}
      </div>

      <header className="topbar">
        <div className="sign">
          <span className="sign-name">{theme.shopName}</span>
        </div>
        <div className="coins" aria-label={`${coins} ${theme.currency.name}`}>
          {theme.currency.emoji} {coins}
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
            onNew={() => setSheet({ type: 'new' })}
          />
        ) : tab === 'dschungel' ? (
          <JungleScreen
            away={away}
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
        <TabButton active={tab === 'cafe'} onClick={() => setTab('cafe')} icon="☕" label="Café" badge={queue.length} />
        <TabButton
          active={tab === 'dschungel'}
          onClick={() => setTab('dschungel')}
          icon="🌴"
          label="Dschungel"
          badge={away.length}
        />
        <TabButton active={tab === 'kasse'} onClick={() => setTab('kasse')} icon="💰" label="Kasse" />
      </nav>

      {toast && <div className="toast">{toast}</div>}

      {sheet?.type === 'new' && (
        <Sheet title="Neuer Kunde" onClose={() => setSheet(null)}>
          <TaskForm onSubmit={submitNew} />
        </Sheet>
      )}
      {sheet?.type === 'edit' && sheetTask && (
        <Sheet title="Bearbeiten" onClose={() => setSheet({ type: 'detail', id: sheetTask.id })}>
          <TaskForm initial={sheetTask} onSubmit={(d) => submitEdit(sheetTask.id, d)} />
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
            onDelete={async () => {
              await deleteTask(sheetTask.id);
              setSheet(null);
              showToast('🗑 Gelöscht');
            }}
          />
        </Sheet>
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
