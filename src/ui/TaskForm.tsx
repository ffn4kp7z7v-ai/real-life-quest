import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { BASE_COINS, endOfDay, endOfDayFromInput, inputFromTimestamp } from '../domain/logic';
import type { Effort, TaskDraft, TaskKind } from '../domain/types';
import { theme } from '../theme';

interface Props {
  initial?: Partial<TaskDraft>;
  isEdit?: boolean;
  /** Spaeter erkannte Werte (z. B. weitere Foto-Seite): fuellt nur leere Felder */
  prefill?: Partial<TaskDraft>;
  /** Inhalt ueber dem Formular, z. B. Fotos */
  top?: ReactNode;
  onSubmit: (draft: TaskDraft) => void;
}

const KINDS: TaskKind[] = ['rechnung', 'brief', 'frist', 'sonstiges'];
const EFFORTS: { id: Effort; label: string }[] = [
  { id: 'klein', label: 'Klein' },
  { id: 'mittel', label: 'Mittel' },
  { id: 'gross', label: 'Groß' },
];

export function TaskForm({ initial, isEdit, prefill, top, onSubmit }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [kind, setKind] = useState<TaskKind>(initial?.kind ?? 'rechnung');
  const [effort, setEffort] = useState<Effort>(initial?.effort ?? 'mittel');
  const [due, setDue] = useState(inputFromTimestamp(initial?.dueAt));
  const [amount, setAmount] = useState(initial?.amount !== undefined ? initial.amount.toFixed(2).replace('.', ',') : '');
  const [note, setNote] = useState(initial?.note ?? '');

  useEffect(() => {
    if (!prefill) return;
    if (prefill.title) {
      setTitle((t) => {
        if (t.trim()) return t;
        // Formular war noch leer: auch Art und Aufwand uebernehmen
        if (prefill.kind) setKind(prefill.kind);
        if (prefill.effort) setEffort(prefill.effort);
        return prefill.title!;
      });
    }
    if (prefill.dueAt !== undefined) setDue((d) => d || inputFromTimestamp(prefill.dueAt));
    if (prefill.amount !== undefined) setAmount((a) => a.trim() ? a : prefill.amount!.toFixed(2).replace('.', ','));
  }, [prefill]);

  const quickDue = (offset: number | null) => {
    setDue(offset === null ? '' : inputFromTimestamp(endOfDay(offset, Date.now())));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const parsedAmount = amount.trim() ? Number(amount.replace(',', '.')) : undefined;
    onSubmit({
      title,
      kind,
      effort,
      dueAt: endOfDayFromInput(due),
      amount: parsedAmount,
      note,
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
          onChange={(e) => setTitle(e.target.value)}
          placeholder="z. B. Stromrechnung bezahlen"
          maxLength={80}
        />
      </label>

      <div className="field">
        <span>Art</span>
        <div className="chips">
          {KINDS.map((k) => (
            <button
              type="button"
              key={k}
              className={`chip ${kind === k ? 'on' : ''}`}
              onClick={() => setKind(k)}
            >
              {theme.orders[k].emoji} {theme.kindLabels[k]}
            </button>
          ))}
        </div>
        <small className="muted">Bestellung: {theme.orders[kind].name}</small>
      </div>

      <div className="field">
        <span>Frist</span>
        <div className="chips">
          <button type="button" className="chip" onClick={() => quickDue(0)}>Heute</button>
          <button type="button" className="chip" onClick={() => quickDue(1)}>Morgen</button>
          <button type="button" className="chip" onClick={() => quickDue(7)}>In 1 Woche</button>
          <button type="button" className={`chip ${due === '' ? 'on' : ''}`} onClick={() => quickDue(null)}>
            Keine
          </button>
        </div>
        <input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
      </div>

      <div className="field">
        <span>Aufwand</span>
        <div className="chips">
          {EFFORTS.map((ef) => (
            <button
              type="button"
              key={ef.id}
              className={`chip ${effort === ef.id ? 'on' : ''}`}
              onClick={() => setEffort(ef.id)}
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
          onChange={(e) => setAmount(e.target.value)}
          placeholder="z. B. 84,50"
        />
      </label>

      <label className="field">
        <span>Notiz (optional)</span>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          placeholder="z. B. Kundennummer, IBAN, Ansprechpartner"
        />
      </label>

      <button className="btn btn-primary btn-block" type="submit" disabled={!title.trim()}>
        {isEdit ? 'Speichern' : 'Kunden hereinlassen'}
      </button>
    </form>
  );
}
