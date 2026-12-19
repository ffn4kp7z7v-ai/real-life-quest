import { CATS, guessCat, type SpendCat } from '../domain/spend';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { BASE_COINS, endOfDay, endOfDayFromInput, inputFromTimestamp } from '../domain/logic';
import type { Effort, TaskDraft, TaskKind } from '../domain/types';
import { theme } from '../theme';
import { initRepeat, repeatToSeries, repeatValid, RepeatFields, type NewSeries, type Repeat } from './SeriesSheet';

interface Props {
  initial?: Partial<TaskDraft>;
  isEdit?: boolean;
  /** Aus Fotos erkannte Werte. Ueberschreibt alle Felder, die nicht von Hand geaendert wurden. */
  auto?: Partial<TaskDraft>;
  /** Inhalt ueber dem Formular, z. B. Fotos */
  top?: ReactNode;
  onSubmit: (draft: TaskDraft) => void;
  /** Nur beim Anlegen: "Wiederkehrend" macht daraus einen Stammkunden */
  onSubmitSeries?: (s: NewSeries) => void;
}

const KINDS: TaskKind[] = ['rechnung', 'brief', 'frist', 'sonstiges'];
const EFFORTS: { id: Effort; label: string }[] = [
  { id: 'klein', label: 'Klein' },
  { id: 'mittel', label: 'Mittel' },
  { id: 'gross', label: 'Groß' },
];

export function TaskForm({ initial, isEdit, auto, top, onSubmit, onSubmitSeries }: Props) {
  // Einmaliger Kunde oder wiederkehrend (wird dann als Stammkunde angelegt)
  const canRepeat = !isEdit && !!onSubmitSeries;
  const [repeating, setRepeating] = useState(false);
  const [rep, setRep] = useState<Repeat>(() => initRepeat(Date.now()));
  const [title, setTitle] = useState(initial?.title ?? '');
  const [kind, setKind] = useState<TaskKind>(initial?.kind ?? 'rechnung');
  const [effort, setEffort] = useState<Effort>(initial?.effort ?? 'mittel');
  const [due, setDue] = useState(inputFromTimestamp(initial?.dueAt));
  const [amount, setAmount] = useState(
    initial?.amount !== undefined ? initial.amount.toFixed(2).replace('.', ',') : '',
  );
  const [note, setNote] = useState(initial?.note ?? '');
  const [category, setCategory] = useState<SpendCat | undefined>(initial?.category);

  // Felder, die der Nutzer selbst geaendert hat, bleiben bei neuen Fotos unangetastet
  const [dirty] = useState(() => new Set<string>());
  const touch =
    <T,>(field: string, set: (v: T) => void) =>
    (v: T) => {
      dirty.add(field);
      set(v);
    };

  useEffect(() => {
    if (isEdit) return;
    if (!dirty.has('title')) setTitle(auto?.title ?? '');
    if (!dirty.has('kind')) setKind(auto?.kind ?? 'rechnung');
    if (!dirty.has('effort')) setEffort(auto?.effort ?? 'mittel');
    if (!dirty.has('due')) setDue(inputFromTimestamp(auto?.dueAt));
    if (!dirty.has('note')) setNote(auto?.note ?? '');
    if (!dirty.has('amount')) setAmount(auto?.amount !== undefined ? auto.amount.toFixed(2).replace('.', ',') : '');
  }, [auto, isEdit, dirty]);

  // Kategorie aus dem Titel vorschlagen, solange man sie nicht selbst gewaehlt hat
  useEffect(() => {
    if (dirty.has('category') || (isEdit && initial?.category)) return;
    setCategory(guessCat(title));
  }, [title, isEdit, initial, dirty]);

  // Datum fuer "heute + offset Tage" im Format des Datumsfelds (zum Markieren der Schnellwahl)
  const dueIn = (offset: number) => inputFromTimestamp(endOfDay(offset, Date.now()));
  const quickDue = (offset: number | null) => {
    dirty.add('due');
    setDue(offset === null ? '' : inputFromTimestamp(endOfDay(offset, Date.now())));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (repeating && onSubmitSeries) {
      const a = amount.trim() ? Number(amount.replace(',', '.')) : undefined;
      if (repeatValid(rep)) onSubmitSeries(repeatToSeries(title, rep, a !== undefined && Number.isFinite(a) ? a : undefined));
      return;
    }
    const parsedAmount = amount.trim() ? Number(amount.replace(',', '.')) : undefined;
    onSubmit({
      title,
      kind,
      effort,
      dueAt: endOfDayFromInput(due),
      amount: parsedAmount,
      note,
      category,
    });
  };

  return (
    <form className="form" onSubmit={submit}>
      {top}
      <label className="field">
        <span>Worum geht's?</span>
        <input
          autoFocus={!initial && !isEdit}
          required
          value={title}
          onChange={(e) => touch('title', setTitle)(e.target.value)}
          placeholder="z. B. Stromrechnung bezahlen"
          maxLength={80}
        />
      </label>

      {canRepeat && (
        <div className="field">
          <span>Wie oft kommt der Kunde?</span>
          <div className="chips">
            <button type="button" className={`chip ${!repeating ? 'on' : ''}`} onClick={() => setRepeating(false)}>
              Einmal
            </button>
            <button
              type="button"
              className={`chip ${repeating ? 'on' : ''}`}
              onClick={() => setRepeating(true)}
              data-testid="repeat-on"
            >
              🔁 Wiederkehrend
            </button>
          </div>
          {repeating && <span className="muted small">Wird als Stammkunde angelegt und kommt regelmäßig wieder.</span>}
        </div>
      )}

      {repeating ? (
        <RepeatFields title={title} value={rep} onChange={setRep} now={Date.now()} />
      ) : (
        <>
          <div className="field">
            <span>Art</span>
            <div className="chips">
              {KINDS.map((k) => (
                <button
                  type="button"
                  key={k}
                  className={`chip ${kind === k ? 'on' : ''}`}
                  onClick={() => touch('kind', setKind)(k)}
                >
                  {theme.kindIcons[k]} {theme.kindLabels[k]}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <span>Frist</span>
            <div className="chips">
              <button type="button" className={`chip ${due === dueIn(0) ? 'on' : ''}`} onClick={() => quickDue(0)}>
                Heute
              </button>
              <button type="button" className={`chip ${due === dueIn(1) ? 'on' : ''}`} onClick={() => quickDue(1)}>
                Morgen
              </button>
              <button type="button" className={`chip ${due === dueIn(7) ? 'on' : ''}`} onClick={() => quickDue(7)}>
                In 1 Woche
              </button>
              <button type="button" className={`chip ${due === '' ? 'on' : ''}`} onClick={() => quickDue(null)}>
                Keine
              </button>
            </div>
            <input type="date" value={due} onChange={(e) => touch('due', setDue)(e.target.value)} />
          </div>

          <div className="field">
            <span>Aufwand</span>
            <div className="chips">
              {EFFORTS.map((ef) => (
                <button
                  type="button"
                  key={ef.id}
                  className={`chip ${effort === ef.id ? 'on' : ''}`}
                  onClick={() => touch('effort', setEffort)(ef.id)}
                >
                  {ef.label} · {BASE_COINS[ef.id]} {theme.currency.emoji}
                </button>
              ))}
            </div>
          </div>

          <label className="field">
            <span>Betrag in € (optional)</span>
            <input
              inputMode="decimal"
              value={amount}
              onChange={(e) => touch('amount', setAmount)(e.target.value)}
              placeholder="z. B. 84,50"
            />
          </label>

          <div className="field">
            <span>Kategorie (für deine Ausgaben, optional)</span>
            <CatChips value={category} onChange={touch('category', setCategory)} />
          </div>

          <label className="field">
            <span>Notiz (optional)</span>
            <textarea
              value={note}
              onChange={(e) => touch('note', setNote)(e.target.value)}
              rows={2}
              placeholder="z. B. Kundennummer, IBAN, Ansprechpartner"
            />
          </label>
        </>
      )}

      <button
        className="btn btn-primary btn-block"
        type="submit"
        disabled={!title.trim() || (repeating && !repeatValid(rep))}
      >
        {isEdit ? 'Speichern' : repeating ? '🔁 Stammkunde anlegen' : 'Kunden hereinlassen'}
      </button>
    </form>
  );
}

/** Auswahl der Ausgaben-Kategorie; nochmal tippen hebt die Auswahl auf */
export function CatChips({ value, onChange }: { value?: SpendCat; onChange: (c: SpendCat | undefined) => void }) {
  return (
    <div className="chips" data-testid="cat-chips">
      {CATS.map((c) => (
        <button type="button" key={c.id} className={`chip ${value === c.id ? 'on' : ''}`} onClick={() => onChange(value === c.id ? undefined : c.id)}>
          {c.emoji} {c.label}
        </button>
      ))}
    </div>
  );
}
