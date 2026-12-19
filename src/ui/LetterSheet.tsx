import { useState } from 'react';
import { LETTERS, letter, type LetterId } from '../domain/letters';
import type { Task } from '../domain/types';
import { customerOf } from '../theme';
import { Animal } from './scene/Animal';

interface Props {
  task: Task;
  name: string;
  onName: (name: string) => void;
  /** erste Nutzung (fuer die Auszeichnung) */
  onUsed: () => void;
}

/** Brief-Vorlagen: Widerspruch, Ratenzahlung, Fristverlaengerung, Unterlagen anfordern */
export function LetterSheet({ task, name, onName, onUsed }: Props) {
  const [id, setId] = useState<LetterId | null>(null);
  const [email, setEmail] = useState('');
  const [ref, setRef] = useState('');
  const [rate, setRate] = useState('');
  const [until, setUntil] = useState('');
  const [copied, setCopied] = useState(false);
  const cust = customerOf(task.customerId);
  const today = new Date().toLocaleDateString('de-DE');
  const untilText = until ? until.split('-').reverse().join('.') : undefined;
  const l = id
    ? letter(id, { topic: task.title, to: '', ref: ref.trim() || undefined, amount: task.amount, name, rate: Number(rate.replace(',', '.')) || undefined, until: untilText, today })
    : undefined;
  const mailto = l && /@/.test(email) ? `mailto:${email.trim()}?subject=${encodeURIComponent(l.subject)}&body=${encodeURIComponent(l.body)}` : undefined;

  return (
    <div className="detail setup letter-sheet" data-testid="letter-sheet">
      <div className="setup-hero">
        <Animal id={task.customerId} className="setup-animal" />
        <p className="setup-say">
          <strong>{cust.name}:</strong> {id ? 'Schon fertig formuliert – du musst es nur noch abschicken.' : 'Welchen Brief soll ich dir schreiben?'}
        </p>
      </div>
      <div className="letter-pick">
        {LETTERS.map((x) => (
          <button key={x.id} className={`letter-opt${id === x.id ? ' on' : ''}`} onClick={() => setId(x.id)} data-testid={`letter-${x.id}`}>
            <span className="letter-emoji">{x.emoji}</span>
            <strong>{x.label}</strong>
            <span className="muted small">{x.hint}</span>
          </button>
        ))}
      </div>
      {l && (
        <>
          <label className="field">
            <span>An (E-Mail, optional)</span>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="service@firma.de" />
          </label>
          <label className="field">
            <span>Kunden- oder Aktenzeichen (optional)</span>
            <input className="input" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="steht oben im Brief" />
          </label>
          {id === 'raten' && (
            <label className="field">
              <span>Rate pro Monat (€)</span>
              <input className="input" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} placeholder="z. B. 25" />
            </label>
          )}
          {id === 'frist' && (
            <label className="field">
              <span>Neue Frist (optional)</span>
              <input className="input" type="date" value={until} onChange={(e) => setUntil(e.target.value)} />
            </label>
          )}
          <label className="field">
            <span>Dein Name (für die Unterschrift)</span>
            <input className="input" value={name} onChange={(e) => onName(e.target.value)} placeholder="Vor- und Nachname" />
          </label>
          <div className="letter">
            <div className="letter-head">
              <span className="muted small">Betreff:</span> {l.subject}
            </div>
            <pre className="letter-body" data-testid="letter-body">{l.body}</pre>
          </div>
          {mailto && (
            <a className="btn btn-primary btn-block" href={mailto} onClick={onUsed}>
              ✉️ Per E-Mail senden
            </a>
          )}
          <button
            className="btn btn-ghost btn-block"
            data-testid="letter-copy"
            onClick={async () => {
              await navigator.clipboard?.writeText(`${l.subject}\n\n${l.body}`).catch(() => undefined);
              setCopied(true);
              onUsed();
            }}
          >
            {copied ? '✓ Kopiert' : '📋 Text kopieren'}
          </button>
        </>
      )}
    </div>
  );
}
