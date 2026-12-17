// Abo kuendigen: Kuendigung fertig formuliert, per Mail oder zum Kopieren.
import { useState } from 'react';
import { cancelLetter } from '../domain/importParse';
import type { Series } from '../domain/series';
import { customerOf } from '../theme';
import { Animal } from './scene/Animal';

interface Props {
  series: Series;
  name: string;
  onName: (name: string) => void;
  /** Uebung im Tutorial: nichts verschicken */
  practice?: boolean;
  onCancelled: (remove: boolean) => void;
}

export function CancelSheet({ series, name, onName, practice, onCancelled }: Props) {
  const c = series.contract!;
  const what = c.category && c.provider !== c.category ? `${c.category} (${c.provider})` : c.provider;
  const { subject, body } = cancelLetter({ provider: c.provider, customerNo: c.customerNo, name, what });
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(!!c.cancelledAt);
  const cust = customerOf(series.customerId);
  const mailto = c.email ? `mailto:${c.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` : undefined;

  return (
    <div className="detail setup">
      <div className="setup-hero">
        <Animal id={series.customerId} className="setup-animal" />
        <p className="setup-say">
          <strong>{cust.name}:</strong>{' '}
          {practice
            ? 'Nur zum Üben – hier siehst du, was ich für dich schreibe. Verschickt wird nichts.'
            : 'Kein Problem – ich hab die Kündigung schon vorbereitet.'}
        </p>
      </div>
      <label className="field">
        <span>Dein Name (für die Unterschrift)</span>
        <input className="input" value={name} onChange={(e) => onName(e.target.value)} placeholder="Vor- und Nachname" />
      </label>
      <div className="letter">
        <div className="letter-head">
          <span className="muted small">An:</span> {c.email ?? <i className="muted">keine Adresse hinterlegt</i>}
          <br />
          <span className="muted small">Betreff:</span> {subject}
        </div>
        <pre className="letter-body">{body}</pre>
      </div>
      {!practice && (
        <>
          {mailto ? (
            <a className="btn btn-primary btn-block" href={mailto} onClick={() => setSent(true)}>
              ✉️ Per E-Mail senden
            </a>
          ) : (
            <p className="muted small">Keine Kündigungsadresse gespeichert – kopiere den Text ins Kontaktformular des Anbieters.</p>
          )}
          <button
            className="btn btn-ghost btn-block"
            onClick={async () => {
              await navigator.clipboard?.writeText(`${subject}\n\n${body}`).catch(() => undefined);
              setCopied(true);
              setSent(true);
            }}
          >
            {copied ? '✓ Kopiert' : '📋 Text kopieren'}
          </button>
          {sent && (
            <div className="actions">
              <button className="btn btn-serve" onClick={() => onCancelled(true)}>
                ✓ Gekündigt – {cust.name} verabschieden
              </button>
            </div>
          )}
        </>
      )}
      {practice && (
        <button className="btn btn-primary btn-block" onClick={() => onCancelled(false)}>
          👍 Verstanden
        </button>
      )}
    </div>
  );
}
