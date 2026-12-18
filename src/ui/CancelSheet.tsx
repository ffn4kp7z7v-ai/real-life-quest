// Abo kuendigen: Kuendigung fertig formuliert, per Mail oder zum Kopieren.
import { useState } from 'react';
import { cancelLetter } from '../domain/importParse';
import type { Contract, Series } from '../domain/series';
import { customerOf } from '../theme';
import { Animal } from './scene/Animal';

interface Props {
  series: Series;
  name: string;
  onName: (name: string) => void;
  /** Uebung im Tutorial: nichts verschicken */
  practice?: boolean;
  /** Vertragsdaten geaendert (Anbieter, Adresse, Kundennr.) */
  onContract?: (c: Contract) => void;
  onCancelled: (remove: boolean) => void;
}

export function CancelSheet({ series, name, onName, practice, onContract, onCancelled }: Props) {
  // Stammkunden ohne Vertragsdaten: Anbieter, Adresse und Kundennr. hier nachtragen
  const [c, setC] = useState<Contract>(() => series.contract ?? { provider: series.title ?? series.name });
  const known = !!series.contract?.email;
  const [editData, setEditData] = useState(!known && !practice);
  const change = (patch: Partial<Contract>) => {
    const next = { ...c, ...patch };
    setC(next);
    onContract?.(next);
  };
  const what = c.category && c.provider !== c.category ? `${c.category} (${c.provider})` : c.provider;
  const { subject, body } = cancelLetter({ provider: c.provider, customerNo: c.customerNo, name, what });
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(!!c.cancelledAt);
  const cust = customerOf(series.customerId);
  const mailto = c.email && /@/.test(c.email) ? `mailto:${c.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` : undefined;

  return (
    <div className="detail setup">
      <div className="setup-hero">
        <Animal id={series.customerId} className="setup-animal" />
        <p className="setup-say">
          <strong>{cust.name}:</strong>{' '}
          {practice
            ? 'Nur zum Üben – hier siehst du, was ich für dich schreibe. Verschickt wird nichts.'
            : known
              ? 'Kein Problem – ich hab die Kündigung schon vorbereitet.'
              : 'Kein Problem! Sag mir noch, an wen die Kündigung geht – den Brief schreibe ich dir.'}
        </p>
      </div>
      {editData ? (
        <div className="contract-fields">
          <label className="field">
            <span>Anbieter / Vertrag</span>
            <input
              className="input"
              value={c.provider}
              onChange={(e) => change({ provider: e.target.value })}
              placeholder="z. B. Musterfit Fitnessstudio"
              data-testid="cancel-provider"
            />
          </label>
          <label className="field">
            <span>Kündigung an (E-Mail)</span>
            <input
              className="input"
              type="email"
              value={c.email ?? ''}
              onChange={(e) => change({ email: e.target.value.trim() || undefined })}
              placeholder="kuendigung@anbieter.de"
              data-testid="cancel-email"
            />
          </label>
          <label className="field">
            <span>Kunden- / Vertragsnummer (optional)</span>
            <input
              className="input"
              value={c.customerNo ?? ''}
              onChange={(e) => change({ customerNo: e.target.value.trim() || undefined })}
              placeholder="steht auf Rechnung oder Vertrag"
            />
          </label>
        </div>
      ) : (
        !practice && (
          <button className="btn btn-ghost btn-small" onClick={() => setEditData(true)}>
            ✏️ Anbieter, Adresse oder Kundennr. ändern
          </button>
        )
      )}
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
