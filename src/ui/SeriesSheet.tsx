import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useMemo, useRef, useState } from 'react';
import { db } from '../data/db';
import { receiptKey } from '../data/series';
import {
  dateKey,
  dayStart,
  nextOccurrences,
  ruleText,
  toIcs,
  WASTE,
  WEEKDAYS,
  whenText,
  type Contract,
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

const fmtDay = (iso: string) =>
  new Date(dayStart(iso)).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });

/** Garantie: Gegenstand, Kaufdatum, Ablauf, Erinnerung und das Quittungsbild */
function WarrantyFacts({ series, now }: { series: Series; now: number }) {
  const w = series.warranty!;
  const photo = useLiveQuery(() => db.photos.where('taskId').equals(receiptKey(series.id)).first(), [series.id]);
  const url = useMemo(() => (photo ? URL.createObjectURL(photo.blob) : undefined), [photo]);
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);
  const [big, setBig] = useState(false);
  const remind = series.occurrences[0]?.date;
  const over = dayStart(w.until) + 86_400_000 <= now;
  return (
    <>
      <dl className="facts">
        <dt>Gegenstand</dt>
        <dd>{w.item}</dd>
        {w.store && (
          <>
            <dt>Gekauft bei</dt>
            <dd>{w.store}</dd>
          </>
        )}
        {w.purchased && (
          <>
            <dt>Kaufdatum</dt>
            <dd>{fmtDay(w.purchased)}</dd>
          </>
        )}
        {w.price !== undefined && (
          <>
            <dt>Preis</dt>
            <dd>{w.price.toFixed(2).replace('.', ',')} €</dd>
          </>
        )}
        <dt>Garantie bis</dt>
        <dd>{over ? `${fmtDay(w.until)} (abgelaufen)` : fmtDay(w.until)}</dd>
        {remind && !over && (
          <>
            <dt>Erinnerung</dt>
            <dd>{fmtDay(remind)}</dd>
          </>
        )}
      </dl>
      {url && (
        <button className="btn btn-ghost btn-block" onClick={() => setBig((b) => !b)}>
          🧾 {big ? 'Quittung zuklappen' : 'Quittung ansehen'}
        </button>
      )}
      {url && big && <img className="receipt-full" src={url} alt={`Quittung: ${w.item}`} />}
    </>
  );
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
          <div className="muted small">{series.warranty ? 'Garantie-Kunde' : 'Stammkunde'} {c.name}</div>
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
      {series.warranty && <WarrantyFacts series={series} now={now} />}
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

      {!series.warranty && (
        <h3 className="section-title dark">{allDates ? `Terminplan (${upcoming.length})` : 'Nächste Termine'}</h3>
      )}
      {!series.warranty && upcoming.length === 0 && <p className="muted">Keine weiteren Termine.</p>}
      {!series.warranty && [...byMonth.entries()].map(([month, list]) => (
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

      {!series.warranty && upcoming.length > 5 && (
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

/** Zustand der Wiederholungs-Auswahl (Stammkunde anlegen und "Neuer Kunde" → wiederkehrend) */
export interface Repeat {
  freq: Freq | 'termine';
  weekdays: number[];
  every: 1 | 2;
  monthDay: number;
  yearDate: string;
  start: string;
  dates: string[];
  timing: 'vortag' | 'tag';
  hour: number;
  /** Abo/Vertrag: Daten fuer den Kuendigen-Knopf */
  abo: { on: boolean; email: string; customerNo: string };
}

export function initRepeat(now: number): Repeat {
  const today = dateKey(now);
  const d0 = new Date(now);
  return {
    freq: 'woechentlich',
    weekdays: [((d0.getDay() + 6) % 7) + 1],
    every: 1,
    monthDay: d0.getDate(),
    yearDate: today,
    start: today,
    dates: [],
    timing: 'tag',
    hour: 8,
    abo: { on: false, email: '', customerNo: '' },
  };
}

export function repeatRule(r: Repeat): Rule | undefined {
  if (r.freq === 'termine') return undefined;
  const [, m, d] = r.yearDate.split('-').map(Number);
  return {
    freq: r.freq,
    start: r.start,
    ...(r.freq === 'woechentlich' ? { weekdays: r.weekdays, every: r.every } : {}),
    ...(r.freq === 'monatlich' ? { monthDay: r.monthDay } : {}),
    ...(r.freq === 'jaehrlich' ? { month: m, day: d } : {}),
  };
}

export function repeatValid(r: Repeat): boolean {
  return r.freq === 'termine' ? r.dates.length > 0 : r.freq !== 'woechentlich' || r.weekdays.length > 0;
}

/** Aus Titel und Wiederholung einen neuen Stammkunden machen */
export function repeatToSeries(title: string, r: Repeat, amount?: number): NewSeries {
  return {
    title: title.trim(),
    rule: repeatRule(r),
    dates: r.freq === 'termine' ? r.dates : undefined,
    timing: r.timing,
    remindHour: r.hour,
    // Abo-Haken oder ein Betrag: als regelmaessige Zahlung merken (zaehlt dann zu den festen Kosten)
    contract:
      r.abo.on || amount !== undefined
        ? {
            provider: title.trim(),
            amount,
            email: (r.abo.on && r.abo.email.trim()) || undefined,
            customerNo: (r.abo.on && r.abo.customerNo.trim()) || undefined,
          }
        : undefined,
  };
}

/** Auswahl: wie oft, an welchem Tag, ab wann, wann kommt der Kunde – mit Vorschau der naechsten Termine */
export function RepeatFields({ title, value, onChange, now }: { title: string; value: Repeat; onChange: (r: Repeat) => void; now: number }) {
  const r = value;
  const set = (patch: Partial<Repeat>) => onChange({ ...r, ...patch });
  const rule = repeatRule(r);
  const preview = useMemo(() => {
    const temp: Series = {
      id: 'neu',
      name: title || 'Neu',
      title: title || 'Neu',
      occurrences: r.freq === 'termine' ? r.dates.map((date) => ({ date, items: [] })) : [],
      rule,
      timing: r.timing,
      remindHour: r.hour,
      customerId: '',
      dismissed: [],
      createdAt: now,
    };
    return nextOccurrences(temp, now, 3);
  }, [title, r, rule, now]);
  const toggleDay = (d: number) =>
    set({ weekdays: r.weekdays.includes(d) ? r.weekdays.filter((x) => x !== d) : [...r.weekdays, d].sort() });

  return (
    <>
      <div className="field">
        <span>Wie oft?</span>
        <div className="chips">
          {(r.dates.length ? [...FREQS, ['termine', 'Feste Termine'] as const] : FREQS).map(([f, l]) => (
            <button type="button" key={f} className={`chip ${r.freq === f ? 'on' : ''}`} onClick={() => set({ freq: f })}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {r.freq === 'woechentlich' && (
        <div className="field">
          <span>An welchem Tag?</span>
          <div className="day-row">
            {WEEKDAYS.map((w, i) => (
              <button type="button" key={w} className={`day-btn ${r.weekdays.includes(i + 1) ? 'on' : ''}`} onClick={() => toggleDay(i + 1)}>
                {w}
              </button>
            ))}
          </div>
          <div className="chips">
            <button type="button" className={`chip ${r.every === 1 ? 'on' : ''}`} onClick={() => set({ every: 1 })}>
              Jede Woche
            </button>
            <button type="button" className={`chip ${r.every === 2 ? 'on' : ''}`} onClick={() => set({ every: 2 })}>
              Alle 2 Wochen
            </button>
          </div>
        </div>
      )}

      {r.freq === 'monatlich' && (
        <div className="field">
          <span>An welchem Tag im Monat?</span>
          <div className="month-grid">
            {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
              <button type="button" key={d} className={`day-btn ${r.monthDay === d ? 'on' : ''}`} onClick={() => set({ monthDay: d })}>
                {d === 31 ? 'Letzter' : `${d}.`}
              </button>
            ))}
          </div>
        </div>
      )}

      {r.freq === 'jaehrlich' && (
        <label className="field">
          <span>An welchem Datum?</span>
          <input type="date" value={r.yearDate} onChange={(e) => e.target.value && set({ yearDate: e.target.value })} />
        </label>
      )}

      {r.freq === 'termine' && (
        <div className="field">
          <span>Erkannte Termine (antippen zum Entfernen)</span>
          <div className="chips">
            {r.dates.map((d) => (
              <button type="button" key={d} className="chip on" onClick={() => set({ dates: r.dates.filter((y) => y !== d) })}>
                {new Date(dayStart(d)).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: '2-digit' })} ✕
              </button>
            ))}
          </div>
        </div>
      )}

      {r.freq !== 'termine' && r.freq !== 'jaehrlich' && (
        <label className="field">
          <span>Ab wann?</span>
          <input type="date" value={r.start} onChange={(e) => e.target.value && set({ start: e.target.value })} />
        </label>
      )}

      <div className="field">
        <span>Wann soll der Kunde kommen?</span>
        <div className="chips">
          <button type="button" className={`chip ${r.timing === 'tag' ? 'on' : ''}`} onClick={() => set({ timing: 'tag' })}>
            Am Tag selbst
          </button>
          <button type="button" className={`chip ${r.timing === 'vortag' ? 'on' : ''}`} onClick={() => set({ timing: 'vortag' })}>
            Am Vorabend
          </button>
        </div>
        <div className="chips">
          {HOURS.map((h) => (
            <button type="button" key={h} className={`chip ${r.hour === h ? 'on' : ''}`} onClick={() => set({ hour: h })}>
              {h}:00
            </button>
          ))}
        </div>
      </div>

      <div className="series-preview">
        <strong>{r.freq === 'termine' ? `${r.dates.length} feste Termine` : rule && ruleText(rule)}</strong>
        {preview.length > 0 ? (
          <span className="muted small">
            Nächste: {preview.map((o) => new Date(dayStart(o.date)).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' })).join(' · ')}
          </span>
        ) : (
          <span className="muted small">Noch kein Termin</span>
        )}
      </div>

      <label className="check-row">
        <input
          type="checkbox"
          checked={r.abo.on}
          onChange={(e) => set({ abo: { ...r.abo, on: e.target.checked } })}
          data-testid="repeat-abo"
        />
        <span>
          <strong>✂️ Abo oder Vertrag</strong>
          <span className="muted small"> – der Kunde bringt dann einen „Abo kündigen“-Knopf mit</span>
        </span>
      </label>
      {r.abo.on && (
        <div className="contract-fields">
          <label className="field">
            <span>Kündigung an (E-Mail, optional)</span>
            <input
              type="email"
              value={r.abo.email}
              placeholder="kuendigung@anbieter.de"
              onChange={(e) => set({ abo: { ...r.abo, email: e.target.value } })}
              data-testid="repeat-abo-email"
            />
          </label>
          <label className="field">
            <span>Kunden- / Vertragsnummer (optional)</span>
            <input value={r.abo.customerNo} onChange={(e) => set({ abo: { ...r.abo, customerNo: e.target.value } })} />
          </label>
        </div>
      )}
    </>
  );
}

export interface NewSeries {
  title: string;
  rule?: Rule;
  dates?: string[];
  timing: 'vortag' | 'tag';
  remindHour: number;
  contract?: Contract;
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
  const [title, setTitle] = useState('');
  const [rep, setRep] = useState<Repeat>(() => initRepeat(now));
  const [ocr, setOcr] = useState<{ busy: boolean; progress: number; msg?: string }>({ busy: false, progress: 0 });
  const fileRef = useRef<HTMLInputElement>(null);
  const valid = title.trim().length > 0 && repeatValid(rep);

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
        setRep((r) => ({ ...r, dates: g.dates!, freq: 'termine' }));
        found.push(`${g.dates.length} Termine`);
      } else if (g.rule) {
        const gr = g.rule;
        setRep((r) => ({
          ...r,
          freq: gr.freq,
          ...(gr.weekdays ? { weekdays: gr.weekdays } : {}),
          ...(gr.every ? { every: gr.every } : {}),
          ...(gr.monthDay ? { monthDay: gr.monthDay } : {}),
        }));
        found.push(ruleText({ ...gr, start: today }));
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

      <RepeatFields title={title} value={rep} onChange={setRep} now={now} />

      <button
        className="btn btn-primary btn-block"
        disabled={!valid}
        data-testid="series-save"
        onClick={() =>
          onCreate(repeatToSeries(title, rep))
        }
      >
        Stammkunde anlegen
      </button>
    </div>
  );
}
