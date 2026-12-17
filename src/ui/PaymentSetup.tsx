// Regelmaessige Zahlung / Abo eintragen – gern aus Bestaetigungs-Mail oder Rechnung.
import { useRef, useState } from 'react';
import { guessContract } from '../domain/importParse';
import { dateKey, type Contract, type Rule } from '../domain/series';
import { theme } from '../theme';
import { Animal } from './scene/Animal';

export const CATEGORIES: [string, string][] = [
  ['🎬', 'Streaming'],
  ['📱', 'Handy'],
  ['🌐', 'Internet'],
  ['🏋️', 'Fitnessstudio'],
  ['⚡', 'Strom'],
  ['🛡', 'Versicherung'],
  ['📰', 'Zeitung'],
  ['🏠', 'Miete'],
];

export interface NewPayment {
  title: string;
  rule: Rule;
  contract: Contract;
}

interface Props {
  now: number;
  customerId?: string;
  onSave: (p: NewPayment) => void;
}

export function PaymentSetup({ now, customerId, onSave }: Props) {
  const d0 = new Date(now);
  const [category, setCategory] = useState('');
  const [provider, setProvider] = useState('');
  const [amount, setAmount] = useState('');
  const [freq, setFreq] = useState<'monatlich' | 'jaehrlich'>('monatlich');
  const [day, setDay] = useState(1);
  const [yearDate, setYearDate] = useState(dateKey(now));
  const [customerNo, setCustomerNo] = useState('');
  const [email, setEmail] = useState('');
  const [mail, setMail] = useState('');
  const [busy, setBusy] = useState<number | null>(null);
  const [msg, setMsg] = useState<string>();
  const fileRef = useRef<HTMLInputElement>(null);
  const c = theme.customers.find((x) => x.id === customerId) ?? theme.customers[2];

  function apply(text: string) {
    const g = guessContract(text);
    const got: string[] = [];
    if (g.provider) (setProvider(g.provider), got.push(g.provider));
    if (g.amount !== undefined) (setAmount(String(g.amount).replace('.', ',')), got.push(`${g.amount.toFixed(2).replace('.', ',')} €`));
    if (g.freq) (setFreq(g.freq), got.push(g.freq === 'monatlich' ? 'monatlich' : 'jährlich'));
    if (g.day) setDay(g.day);
    if (g.customerNo) (setCustomerNo(g.customerNo), got.push(`Kundennr. ${g.customerNo}`));
    if (g.email) (setEmail(g.email), got.push(g.email));
    setMsg(got.length ? `Gefunden: ${got.join(' · ')}. Bitte kurz prüfen.` : 'Da habe ich nichts gefunden – bitte unten eintragen.');
  }

  async function read(file: File) {
    setBusy(0);
    setMsg(undefined);
    try {
      const { fileText } = await import('../photo/pdf');
      const { raw } = await fileText(file, (p) => setBusy(p));
      apply(raw);
    } catch {
      setMsg('Die Datei konnte ich nicht lesen.');
    } finally {
      setBusy(null);
    }
  }

  const value = Number(amount.replace(',', '.'));
  const name = provider.trim() || category;
  const valid = name.length > 0;

  function save() {
    const [, m, d] = yearDate.split('-').map(Number);
    const rule: Rule =
      freq === 'monatlich' ? { freq, monthDay: day, start: dateKey(now) } : { freq, month: m, day: d, start: dateKey(now) };
    const what = provider.trim() && category ? `${category} (${provider.trim()})` : name;
    onSave({
      title: `${what}${value > 0 ? `: ${value.toFixed(2).replace('.', ',')} €` : ''} wird abgebucht`,
      rule,
      contract: {
        provider: name,
        category: category || undefined,
        amount: value > 0 ? value : undefined,
        customerNo: customerNo.trim() || undefined,
        email: email.trim() || undefined,
      },
    });
  }

  return (
    <div className="detail setup">
      <div className="setup-hero">
        <Animal id={c.id} className="setup-animal" />
        <p className="setup-say">
          <strong>{c.name}:</strong> Gib mir die Bestätigungs-Mail oder Rechnung – dann merke ich mir Betrag, Kundennummer
          und Kündigungsadresse. Ich komme am Vortag jeder Abbuchung vorbei.
        </p>
      </div>

      <h3 className="section-title dark">📧 Aus Mail oder Rechnung</h3>
      <textarea
        className="input mail-paste"
        rows={3}
        placeholder="Bestätigungs-Mail hier einfügen (lange tippen → Einsetzen)"
        value={mail}
        onChange={(e) => setMail(e.target.value)}
        aria-label="Mail-Text"
      />
      <div className="setup-row">
        <button className="btn btn-ghost" onClick={() => apply(mail)} disabled={!mail.trim()}>
          🔍 Auslesen
        </button>
        <button className="btn btn-ghost" onClick={() => fileRef.current?.click()} disabled={busy !== null}>
          📄 PDF / Foto / .eml
        </button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.eml,.txt,application/pdf,message/rfc822,image/*"
        hidden
        data-testid="pay-file"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (f) void read(f);
        }}
      />
      {busy !== null && (
        <div className="ocr-progress">
          <span>{c.emoji} liest…</span>
          <progress value={busy} max={1} />
        </div>
      )}
      {msg && <p className="found">{msg}</p>}
      <p className="muted small">Alles bleibt auf deinem Handy – nichts wird verschickt.</p>

      <h3 className="section-title dark">Was zahlst du?</h3>
      <div className="chips">
        {CATEGORIES.map(([e, l]) => (
          <button key={l} className={`chip${category === l ? ' on' : ''}`} onClick={() => setCategory(category === l ? '' : l)}>
            {e} {l}
          </button>
        ))}
      </div>
      <label className="field">
        <span>Anbieter</span>
        <input className="input" value={provider} onChange={(e) => setProvider(e.target.value)} placeholder="z. B. Musterfit" />
      </label>
      <div className="setup-row">
        <label className="field grow">
          <span>Betrag €</span>
          <input className="input" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="9,99" />
        </label>
        <div className="field">
          <span>Rhythmus</span>
          <div className="seg light-seg">
            <button className={freq === 'monatlich' ? 'on' : ''} onClick={() => setFreq('monatlich')}>
              Monatlich
            </button>
            <button className={freq === 'jaehrlich' ? 'on' : ''} onClick={() => setFreq('jaehrlich')}>
              Jährlich
            </button>
          </div>
        </div>
      </div>
      {freq === 'monatlich' ? (
        <label className="field">
          <span>Abbuchung am</span>
          <select className="input" value={day} onChange={(e) => setDay(Number(e.target.value))}>
            {Array.from({ length: 31 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n === 31 ? 'letzten Tag' : `${n}.`} im Monat
              </option>
            ))}
          </select>
        </label>
      ) : (
        <label className="field">
          <span>Abbuchung am</span>
          <input className="input" type="date" value={yearDate} min={dateKey(d0.getTime())} onChange={(e) => setYearDate(e.target.value)} />
        </label>
      )}
      <label className="field">
        <span>Kunden-/Vertragsnummer</span>
        <input className="input" value={customerNo} onChange={(e) => setCustomerNo(e.target.value)} placeholder="optional" />
      </label>
      <label className="field">
        <span>E-Mail für Kündigung</span>
        <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="z. B. kuendigung@anbieter.de" />
      </label>
      <button className="btn btn-primary btn-block" disabled={!valid} onClick={save}>
        ✓ Eintragen
      </button>
    </div>
  );
}
