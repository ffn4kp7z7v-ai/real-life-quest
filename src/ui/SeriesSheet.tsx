import { useMemo, useRef, useState } from 'react';
import {
  dateKey,
  dayStart,
  nextOccurrences,
  ruleText,
  toIcs,
  WASTE,
  WEEKDAYS,
  whenText,
  type Freq,
  type Rule,
  type Series,
} from '../domain/series';
import { guessSeries } from '../domain/seriesParse';
import { customerOf } from '../theme';
import { Animal } from './scene/Animal';

interface Props {
  series: Series;
  now: number;
  onDelete: () => void;
  onCancelAbo?: () => void;
}

function downloadIcs(s: Series, now: number) {
  const blob = new Blob([toIcs(s, now)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${s.name.replace(/[^\wäöüÄÖÜß-]+/g, '-')}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function SeriesSheet({ series, now, onDelete, onCancelAbo }: Props) {
  const [confirm, setConfirm] = useState(false);
  const [allDates, setAllDates] = useState(false);
  const upcoming = nextOccurrences(series, now);
  // nur die naechsten 5 zeigen, der ganze Plan ist ausklappbar
  const shown = allDates ? upcoming : upcoming.slice(0, 5);
  const byMonth = new Map<string, typeof upcoming>();
  for (const o of shown) {
    const label = new Date(dayStart(o.date)).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
    byMonth.set(label, [...(byMonth.get(label) ?? []), o]);
  }
  const c = customerOf(series.customerId);
  const waste = !series.rule && !series.title;

  return (
    <div className="detail">
      <div className="detail-hero">
        <Animal id={series.customerId} className="series-animal" />
        <div>
          <div className="muted small">Stammkunde {c.name}</div>
          <div className="detail-order">{series.name}</div>
        </div>
      </div>
      {waste ? (
        <p className="muted small">
          Kommt jeweils am Vorabend um {series.remindHour}:00 Uhr ins Café und erinnert dich, die Tonnen
          rauszustellen. Bedienen = Tonne steht draußen.
        </p>
      ) : (
        <p className="muted small">
          {series.rule ? ruleText(series.rule) : 'Feste Termine'} · kommt {whenText(series)} ins Café. Bedienen =
          erledigt.
        </p>
      )}

      {series.contract && (
        <dl className="facts">
          <dt>Anbieter</dt>
          <dd>{series.contract.provider}</dd>
          {series.contract.amount !== undefined && (
            <>
              <dt>Betrag</dt>
              <dd>{series.contract.amount.toFixed(2).replace('.', ',')} €</dd>
            </>
          )}
          {series.contract.customerNo && (
            <>
              <dt>Kundennr.</dt>
              <dd>{series.contract.customerNo}</dd>
            </>
          )}
          {series.contract.email && (
            <>
              <dt>Kündigung an</dt>
              <dd>{series.contract.email}</dd>
            </>
          )}
          {series.contract.cancelledAt && (
            <>
              <dt>Gekündigt</dt>
              <dd>{new Date(series.contract.cancelledAt).toLocaleDateString('de-DE')}</dd>
            </>
          )}
        </dl>
      )}
      {onCancelAbo && (
        <button className="btn btn-cancel-abo btn-block" onClick={onCancelAbo}>
          ✂️ Abo kündigen
        </button>
      )}
      <button className="btn btn-primary btn-block" onClick={() => downloadIcs(series, now)}>
        📅 In iPhone-Kalender übernehmen
      </button>
      <p className="muted small">
        Speichert alle Termine mit Erinnerung ({whenText(series)}) in deinem Kalender – dann
        erinnert dich das Handy auch, wenn die App geschlossen ist.
      </p>

      <h3 className="section-title dark">{allDates ? `Terminplan (${upcoming.length})` : 'Nächste Termine'}</h3>
      {upcoming.length === 0 && <p className="muted">Keine weiteren Termine.</p>}
      {[...byMonth.entries()].map(([month, list]) => (
        <div key={month} className="month">
          <div className="month-name">{month}</div>
          <ul className="dates">
            {list.map((o) => (
              <li key={o.date}>
                <span className="date">
                  {new Date(dayStart(o.date)).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' })}
                </span>
                <span className="waste">
                  {o.items.map((i) => (
                    <span key={i} className={`waste-tag w-${i}`}>
                      {WASTE[i].emoji} {WASTE[i].label}
                    </span>
                  ))}
                  {o.shifted && <span className="waste-tag shifted">! verschoben</span>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {upcoming.length > 5 && (
        <button className="btn btn-ghost btn-block plan-toggle" onClick={() => setAllDates((v) => !v)} aria-expanded={allDates}>
          {allDates ? '▲ Terminplan einklappen' : `▼ Alle ${upcoming.length} Termine zeigen`}
        </button>
      )}

      <div className="actions">
        {confirm ? (
          <button className="btn btn-danger" onClick={onDelete}>
            Wirklich entfernen?
          </button>
        ) : (
          <button className="btn btn-ghost" onClick={() => setConfirm(true)}>
            🗑 Stammkunde entfernen
          </button>
        )}
      </div>
    </div>
  );
}

const FREQS: [Freq | 'termine', string][] = [
  ['taeglich', 'Täglich'],
  ['arbeitstage', 'Arbeitstage'],
  ['woechentlich', 'Wöchentlich'],
  ['monatlich', 'Monatlich'],
  ['jaehrlich', 'Jährlich'],
];
const IDEAS = ['Pflanzen gießen', 'Miete prüfen', 'Medikamente', 'Altpapier', 'Zähler ablesen', 'Staubsaugen'];
const HOURS = [7, 8, 12, 18, 20];

export interface NewSeries {
  title: string;
  rule?: Rule;
  dates?: string[];
  timing: 'vortag' | 'tag';
  remindHour: number;
}

interface AddProps {
  now: number;
  onPickPlan: () => void;
  onPayment: () => void;
  onCreate: (s: NewSeries) => void;
}

/** Stammkunde hinzufuegen: selbst eintragen, per Foto oder fertiger Abfallplan */
export function AddSeriesSheet({ now, onPickPlan, onPayment, onCreate }: AddProps) {
  const today = dateKey(now);
  const d0 = new Date(now);
  const isoDow = ((d0.getDay() + 6) % 7) + 1;
  const [title, setTitle] = useState('');
  const [freq, setFreq] = useState<Freq | 'termine'>('woechentlich');
  const [weekdays, setWeekdays] = useState<number[]>([isoDow]);
  const [every, setEvery] = useState<1 | 2>(1);
  const [monthDay, setMonthDay] = useState(d0.getDate());
  const [yearDate, setYearDate] = useState(today);
  const [start, setStart] = useState(today);
  const [dates, setDates] = useState<string[]>([]);
  const [timing, setTiming] = useState<'vortag' | 'tag'>('tag');
  const [hour, setHour] = useState(8);
  const [ocr, setOcr] = useState<{ busy: boolean; progress: number; msg?: string }>({ busy: false, progress: 0 });
  const fileRef = useRef<HTMLInputElement>(null);

  const rule: Rule | undefined = useMemo(() => {
    if (freq === 'termine') return undefined;
    const [, m, d] = yearDate.split('-').map(Number);
    return {
      freq,
      start,
      ...(freq === 'woechentlich' ? { weekdays, every } : {}),
      ...(freq === 'monatlich' ? { monthDay } : {}),
      ...(freq === 'jaehrlich' ? { month: m, day: d } : {}),
    };
  }, [freq, start, weekdays, every, monthDay, yearDate]);

  const preview = useMemo(() => {
    const temp: Series = {
      id: 'neu',
      name: title || 'Neu',
      title: title || 'Neu',
      occurrences: freq === 'termine' ? dates.map((date) => ({ date, items: [] })) : [],
      rule,
      timing,
      remindHour: hour,
      customerId: '',
      dismissed: [],
      createdAt: now,
    };
    return nextOccurrences(temp, now, 3);
  }, [title, freq, dates, rule, timing, hour, now]);

  const valid =
    title.trim().length > 0 &&
    (freq === 'termine' ? dates.length > 0 : freq !== 'woechentlich' || weekdays.length > 0);

  async function onPhoto(file: File) {
    setOcr({ busy: true, progress: 0 });
    try {
      const [{ loadImage }, { recognize }] = await Promise.all([import('../photo/image'), import('../photo/ocr')]);
      const canvas = await loadImage(file);
      const lines = await recognize(canvas, (p) => setOcr({ busy: true, progress: p }));
      const g = guessSeries(lines, now);
      if (g.title && !title) setTitle(g.title);
      const found: string[] = [];
      if (g.dates?.length) {
        setDates(g.dates);
        setFreq('termine');
        found.push(`${g.dates.length} Termine`);
      } else if (g.rule) {
        setFreq(g.rule.freq);
        if (g.rule.weekdays) setWeekdays(g.rule.weekdays);
        if (g.rule.every) setEvery(g.rule.every);
        if (g.rule.monthDay) setMonthDay(g.rule.monthDay);
        found.push(ruleText({ ...g.rule, start: today }));
      }
      setOcr({
        busy: false,
        progress: 1,
        msg: found.length
          ? `Erkannt: ${found.join(', ')}. Bitte kurz prüfen.`
          : 'Keine Wiederholung erkannt – bitte unten auswählen.',
      });
    } catch {
      setOcr({ busy: false, progress: 0, msg: 'Foto konnte nicht gelesen werden.' });
    }
  }

  const toggleDay = (d: number) =>
    setWeekdays((w) => (w.includes(d) ? w.filter((x) => x !== d) : [...w, d].sort()));

  return (
    <div className="detail add-series">
      <p className="muted small">Ein Stammkunde kommt regelmäßig wieder und erinnert dich an etwas Wiederkehrendes.</p>

      <div className="add-src">
        <button className="plan-opt" onClick={() => fileRef.current?.click()} disabled={ocr.busy}>
          <span className="list-emoji">📷</span>
          <span className="list-text">
            <strong>Per Foto</strong>
            <span className="muted small">Plan, Zettel oder Brief</span>
          </span>
        </button>
        <button className="plan-opt" onClick={onPickPlan}>
          <span className="list-emoji">🗑</span>
          <span className="list-text">
            <strong>Abfallkalender</strong>
            <span className="muted small">Datei, Foto oder fertiger Plan</span>
          </span>
        </button>
        <button className="plan-opt" onClick={onPayment}>
          <span className="list-emoji">💶</span>
          <span className="list-text">
            <strong>Zahlung / Abo</strong>
            <span className="muted small">Mit Kündigen-Knopf</span>
          </span>
        </button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        data-testid="series-photo"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (f) void onPhoto(f);
        }}
      />
      {ocr.busy && (
        <div className="ocr-progress">
          <div style={{ width: `${Math.round(ocr.progress * 100)}%` }} />
          <span>Lese Foto … {Math.round(ocr.progress * 100)} %</span>
        </div>
      )}
      {ocr.msg && <p className="ocr-msg small">{ocr.msg}</p>}

      <h3 className="section-title dark">✏️ Selbst eintragen</h3>

      <label className="field">
        <span>Was?</span>
        <input
          value={title}
          maxLength={40}
          placeholder="z. B. Pflanzen gießen"
          onChange={(e) => setTitle(e.target.value)}
          data-testid="series-title"
        />
      </label>
      {!title && (
        <div className="chips">
          {IDEAS.map((i) => (
            <button key={i} className="chip" onClick={() => setTitle(i)}>
              {i}
            </button>
          ))}
        </div>
      )}

      <div className="field">
        <span>Wie oft?</span>
        <div className="chips">
          {(dates.length ? [...FREQS, ['termine', 'Feste Termine'] as const] : FREQS).map(([f, l]) => (
            <button key={f} className={`chip ${freq === f ? 'on' : ''}`} onClick={() => setFreq(f)}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {freq === 'woechentlich' && (
        <div className="field">
          <span>An welchem Tag?</span>
          <div className="day-row">
            {WEEKDAYS.map((w, i) => (
              <button
                key={w}
                className={`day-btn ${weekdays.includes(i + 1) ? 'on' : ''}`}
                onClick={() => toggleDay(i + 1)}
              >
                {w}
              </button>
            ))}
          </div>
          <div className="chips">
            <button className={`chip ${every === 1 ? 'on' : ''}`} onClick={() => setEvery(1)}>
              Jede Woche
            </button>
            <button className={`chip ${every === 2 ? 'on' : ''}`} onClick={() => setEvery(2)}>
              Alle 2 Wochen
            </button>
          </div>
        </div>
      )}

      {freq === 'monatlich' && (
        <div className="field">
          <span>An welchem Tag im Monat?</span>
          <div className="month-grid">
            {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
              <button key={d} className={`day-btn ${monthDay === d ? 'on' : ''}`} onClick={() => setMonthDay(d)}>
                {d === 31 ? 'Letzter' : `${d}.`}
              </button>
            ))}
          </div>
        </div>
      )}

      {freq === 'jaehrlich' && (
        <label className="field">
          <span>An welchem Datum?</span>
          <input type="date" value={yearDate} onChange={(e) => e.target.value && setYearDate(e.target.value)} />
        </label>
      )}

      {freq === 'termine' && (
        <div className="field">
          <span>Erkannte Termine (antippen zum Entfernen)</span>
          <div className="chips">
            {dates.map((d) => (
              <button key={d} className="chip on" onClick={() => setDates((x) => x.filter((y) => y !== d))}>
                {new Date(dayStart(d)).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: '2-digit' })} ✕
              </button>
            ))}
          </div>
        </div>
      )}

      {freq !== 'termine' && freq !== 'jaehrlich' && (
        <label className="field">
          <span>Ab wann?</span>
          <input type="date" value={start} onChange={(e) => e.target.value && setStart(e.target.value)} />
        </label>
      )}

      <div className="field">
        <span>Wann soll der Kunde kommen?</span>
        <div className="chips">
          <button className={`chip ${timing === 'tag' ? 'on' : ''}`} onClick={() => setTiming('tag')}>
            Am Tag selbst
          </button>
          <button className={`chip ${timing === 'vortag' ? 'on' : ''}`} onClick={() => setTiming('vortag')}>
            Am Vorabend
          </button>
        </div>
        <div className="chips">
          {HOURS.map((h) => (
            <button key={h} className={`chip ${hour === h ? 'on' : ''}`} onClick={() => setHour(h)}>
              {h}:00
            </button>
          ))}
        </div>
      </div>

      <div className="series-preview">
        <strong>{freq === 'termine' ? `${dates.length} feste Termine` : rule && ruleText(rule)}</strong>
        {preview.length > 0 ? (
          <span className="muted small">
            Nächste: {preview.map((o) => new Date(dayStart(o.date)).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' })).join(' · ')}
          </span>
        ) : (
          <span className="muted small">Noch kein Termin</span>
        )}
      </div>

      <button
        className="btn btn-primary btn-block"
        disabled={!valid}
        data-testid="series-save"
        onClick={() =>
          onCreate({
            title: title.trim(),
            rule,
            dates: freq === 'termine' ? dates : undefined,
            timing,
            remindHour: hour,
          })
        }
      >
        Stammkunde anlegen
      </button>
    </div>
  );
}
