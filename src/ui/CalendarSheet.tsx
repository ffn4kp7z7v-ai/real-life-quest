import { useMemo, useState } from 'react';
import { dayKey } from '../domain/logic';
import { formatTime } from '../domain/format';
import { dueOf, occurrenceLabel, occurrencesOf, type Series } from '../domain/series';
import type { Task } from '../domain/types';
import { customerOf, theme } from '../theme';

// Interner Kalender: Fristen, Rueckkehr weggeschickter Kunden und Stammkunden-Termine.

interface Entry {
  ts: number;
  icon: string;
  text: string;
  sub?: string;
  taskId?: string;
  seriesId?: string;
  overdue?: boolean;
}

interface Props {
  tasks: Task[];
  series: Series[];
  now: number;
  onOpenTask: (id: string) => void;
  onOpenSeries: (id: string) => void;
}

const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

function dayLabel(ts: number, now: number): string {
  const k = dayKey(ts);
  if (k === dayKey(now)) return 'Heute';
  if (k === dayKey(now + 86400000)) return 'Morgen';
  return new Date(ts).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' });
}

export function buildEntries(tasks: Task[], series: Series[], now: number): Entry[] {
  const out: Entry[] = [];
  for (const t of tasks) {
    if (t.status === 'erledigt' || t.seriesKey) continue;
    const icon = theme.kindIcons[t.kind];
    if (t.dueAt) {
      out.push({ ts: t.dueAt, icon, text: t.title, sub: customerOf(t.customerId).name, taskId: t.id, overdue: t.dueAt < now });
    }
    if (t.status === 'weg' && t.snoozedUntil && t.snoozedUntil > now) {
      out.push({ ts: t.snoozedUntil, icon: '🌿', text: t.title, sub: `kommt zurück um ${formatTime(t.snoozedUntil)}`, taskId: t.id });
    }
  }
  for (const s of series) {
    for (const o of occurrencesOf(s, now - 86400000 * 31, now + 86400000 * 400)) {
      const ts = dueOf(s, o);
      if (s.dismissed.includes(`${s.id}|${o.date}`)) continue;
      out.push({ ts, icon: customerOf(s.customerId).emoji, text: occurrenceLabel(s, o), sub: s.name, seriesId: s.id });
    }
  }
  return out.sort((a, b) => a.ts - b.ts);
}

export function CalendarSheet({ tasks, series, now, onOpenTask, onOpenSeries }: Props) {
  const entries = useMemo(() => buildEntries(tasks, series, now), [tasks, series, now]);
  const byDay = useMemo(() => {
    const m = new Map<string, Entry[]>();
    for (const e of entries) {
      const k = dayKey(e.ts);
      m.set(k, [...(m.get(k) ?? []), e]);
    }
    return m;
  }, [entries]);

  const today = new Date(now);
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState(() => dayKey(now));

  // Raster: Montag als Wochenanfang
  const first = new Date(month);
  const offset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ];

  const overdue = entries.filter((e) => e.overdue);
  const upcoming = entries.filter((e) => e.ts >= now - 3600000 * 12 && !e.overdue).slice(0, 8);
  const selectedEntries = byDay.get(selected) ?? [];

  const open = (e: Entry) => (e.taskId ? onOpenTask(e.taskId) : e.seriesId ? onOpenSeries(e.seriesId) : undefined);
  const row = (e: Entry, i: number, withDay = false) => (
    <li key={i}>
      <button className={`cal-entry${e.overdue ? ' overdue' : ''}`} onClick={() => open(e)}>
        <span className="cal-icon">{e.icon}</span>
        <span className="cal-text">
          <strong>{e.text}</strong>
          <span className="muted small">
            {withDay ? `${dayLabel(e.ts, now)} · ` : ''}
            {e.sub}
          </span>
        </span>
      </button>
    </li>
  );

  return (
    <div className="calendar">
      <div className="cal-head">
        <button className="btn btn-ghost" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} aria-label="Voriger Monat">
          ◀
        </button>
        <strong>{month.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}</strong>
        <button className="btn btn-ghost" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} aria-label="Nächster Monat">
          ▶
        </button>
      </div>
      <div className="cal-grid">
        {WEEKDAYS.map((w) => (
          <span key={w} className="cal-wd">
            {w}
          </span>
        ))}
        {cells.map((d, i) => {
          if (!d) return <span key={i} />;
          const k = dayKey(d.getTime());
          const list = byDay.get(k) ?? [];
          const cls = ['cal-day', k === dayKey(now) ? 'today' : '', k === selected ? 'sel' : '', list.some((e) => e.overdue) ? 'has-overdue' : ''].join(' ');
          return (
            <button key={i} className={cls} onClick={() => setSelected(k)}>
              {d.getDate()}
              <span className="cal-dots">
                {list.slice(0, 3).map((e, j) => (
                  <i key={j} className={e.seriesId ? 'dot-regular' : e.icon === '🌿' ? 'dot-back' : 'dot-due'} />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <h4 className="cal-sub">{dayLabel(new Date(selected.replace(/-/g, '/')).getTime(), now)}</h4>
      {selectedEntries.length ? <ul className="cal-list">{selectedEntries.map((e, i) => row(e, i))}</ul> : <p className="muted small">Nichts an diesem Tag.</p>}

      {overdue.length > 0 && (
        <>
          <h4 className="cal-sub">⚠️ Überfällig</h4>
          <ul className="cal-list">{overdue.map((e, i) => row(e, i, true))}</ul>
        </>
      )}

      <h4 className="cal-sub">Als Nächstes</h4>
      {upcoming.length ? <ul className="cal-list">{upcoming.map((e, i) => row(e, i, true))}</ul> : <p className="muted small">Keine Termine – alles entspannt.</p>}
    </div>
  );
}
