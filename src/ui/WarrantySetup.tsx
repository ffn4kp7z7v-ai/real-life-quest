// Quittung mit Garantie hochladen: Gegenstand, Kaufdatum und Garantiedauer werden ausgelesen.
// Ein Kunde kommt eine Woche bevor die Garantie ablaeuft – auch wenn das erst in Jahren ist.
import { CatChips } from './TaskForm';
import { guessCat, type SpendCat } from '../domain/spend';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { PendingPhoto } from '../data/photos';
import { guessWarranty, warrantyEnd } from '../domain/importParse';
import { dateKey, dayStart, WARRANTY_LEAD_DAYS, type Warranty } from '../domain/series';
import { theme } from '../theme';
import { Animal } from './scene/Animal';

interface Props {
  now: number;
  customerId?: string;
  /** customerId: dieser Kunde kommt spaeter zur Erinnerung */
  onSave: (w: Warranty, receipt: PendingPhoto | undefined, customerId: string) => void;
}

/** Garantie-Dauer in Monaten; 0 = festes Enddatum */
const DURATIONS: [number, string][] = [
  [12, '1 Jahr'],
  [24, '2 Jahre'],
  [36, '3 Jahre'],
  [60, '5 Jahre'],
  [0, 'Bis Datum'],
];

const fmt = (iso: string) =>
  new Date(dayStart(iso)).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });

/** "in 1 Jahr und 3 Monaten" */
function distance(fromTs: number, iso: string): string {
  const days = Math.round((dayStart(iso) - fromTs) / 86_400_000);
  if (days < 0) return 'schon vorbei';
  if (days === 0) return 'heute';
  if (days < 60) return `in ${days} Tagen`;
  const months = Math.round(days / 30.44);
  const y = Math.floor(months / 12);
  const m = months % 12;
  const part = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  if (!y) return `in ${part(m, 'Monat', 'Monaten')}`;
  return `in ${part(y, 'Jahr', 'Jahren')}${m ? ` und ${part(m, 'Monat', 'Monaten')}` : ''}`;
}

export function WarrantySetup({ now, customerId, onSave }: Props) {
  const today = dateKey(now);
  const [item, setItem] = useState('');
  const [store, setStore] = useState('');
  const [purchased, setPurchased] = useState(today);
  const [months, setMonths] = useState(24);
  const [until, setUntil] = useState('');
  const [price, setPrice] = useState<number>();
  const [priceText, setPriceText] = useState('');
  const [category, setCategory] = useState<SpendCat>();
  const [catTouched, setCatTouched] = useState(false);
  useEffect(() => {
    if (!catTouched) setCategory(guessCat(`${item} ${store}`) ?? (item ? 'haushalt' : undefined));
  }, [item, store, catTouched]);
  const [receipt, setReceipt] = useState<PendingPhoto>();
  const [busy, setBusy] = useState<number | null>(null);
  const [msg, setMsg] = useState<string>();
  const fileRef = useRef<HTMLInputElement>(null);
  const c = theme.customers.find((x) => x.id === customerId) ?? theme.customers[5] ?? theme.customers[0];

  const preview = useMemo(() => (receipt ? URL.createObjectURL(receipt.blob) : undefined), [receipt]);
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  const end = months > 0 ? (purchased ? warrantyEnd(purchased, months) : '') : until;
  const remindTs = end ? Math.max(dayStart(end) - WARRANTY_LEAD_DAYS * 86_400_000, dayStart(today)) : 0;
  const expired = !!end && dayStart(end) < dayStart(today);
  const valid = item.trim().length > 0 && !!end && !expired;

  async function read(file: File) {
    setBusy(0);
    setMsg(undefined);
    try {
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      let text = '';
      let canvas: HTMLCanvasElement | undefined;
      if (isPdf) {
        const pdf = await import('../photo/pdf');
        text = (await pdf.fileText(file, (p) => setBusy(p))).raw;
        canvas = await pdf.pdfPageCanvas(file);
      } else if (file.type.startsWith('image/')) {
        const [{ loadImage }, { recognize }] = await Promise.all([import('../photo/image'), import('../photo/ocr')]);
        canvas = await loadImage(file);
        text = (await recognize(canvas, (p) => setBusy(p))).map((l) => l.text).join('\n');
      } else {
        text = await file.text();
      }
      if (canvas) {
        const { renderRedacted } = await import('../photo/image');
        setReceipt(await renderRedacted(canvas, []));
      }
      const g = guessWarranty(text, now);
      const got: string[] = [];
      if (g.item) (setItem(g.item), got.push(g.item));
      if (g.store) (setStore(g.store), got.push(g.store));
      if (g.purchased) (setPurchased(g.purchased), got.push(`gekauft ${fmt(g.purchased)}`));
      if (g.until) (setMonths(0), setUntil(g.until), got.push(`Garantie bis ${fmt(g.until)}`));
      else if (g.months) {
        const known = DURATIONS.some(([m]) => m === g.months);
        if (known) setMonths(g.months);
        else if (g.purchased) (setMonths(0), setUntil(warrantyEnd(g.purchased, g.months)));
        got.push(`${g.months % 12 ? `${g.months} Monate` : `${g.months / 12} ${g.months === 12 ? 'Jahr' : 'Jahre'}`} Garantie`);
      }
      if (g.price !== undefined) (setPrice(g.price), setPriceText(g.price.toFixed(2).replace('.', ',')), got.push(`${g.price.toFixed(2).replace('.', ',')} €`));
      setMsg(
        got.length
          ? `Gefunden: ${got.join(' · ')}. Bitte kurz prüfen.${g.months || g.until ? '' : ' Keine Garantiedauer gefunden – 2 Jahre (gesetzlich) sind vorgewählt.'}`
          : 'Auf der Quittung habe ich nichts erkannt – bitte unten eintragen.',
      );
    } catch {
      setMsg('Die Datei konnte ich nicht lesen – bitte unten eintragen.');
    } finally {
      setBusy(null);
    }
  }

  function save() {
    if (!valid) return;
    onSave(
      {
        item: item.trim(),
        store: store.trim() || undefined,
        purchased: purchased || undefined,
        until: end,
        price,
        category,
      },
      receipt,
      c.id,
    );
  }

  return (
    <div className="detail setup">
      <div className="setup-hero">
        <Animal id={c.id} className="setup-animal" />
        <p className="setup-say">
          <strong>{c.name}:</strong> Gib mir die Quittung – ich lese Gegenstand, Kaufdatum und Garantie heraus und komme{' '}
          <b>eine Woche bevor die Garantie abläuft</b>. Auch wenn das erst in ein paar Jahren ist.
        </p>
      </div>

      <div className="setup-row">
        <button className="btn btn-ghost" onClick={() => fileRef.current?.click()} disabled={busy !== null}>
          🧾 Quittung hochladen (Foto / PDF)
        </button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.txt,.eml,application/pdf,image/*"
        hidden
        data-testid="warranty-file"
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
      {preview && <img className="receipt-thumb" src={preview} alt="Quittung" />}
      <p className="muted small">Die Quittung bleibt nur auf deinem Handy – nichts wird verschickt.</p>

      <label className="field">
        <span>Was hast du gekauft?</span>
        <input className="input" value={item} onChange={(e) => setItem(e.target.value)} placeholder="z. B. Waschmaschine" maxLength={40} data-testid="warranty-item" />
      </label>
      <label className="field">
        <span>Wo gekauft? (optional)</span>
        <input className="input" value={store} onChange={(e) => setStore(e.target.value)} placeholder="z. B. Mustermarkt" maxLength={40} />
      </label>
      <label className="field">
        <span>Preis in € (optional)</span>
        <input
          className="input"
          inputMode="decimal"
          value={priceText}
          placeholder="z. B. 449,00"
          onChange={(e) => {
            setPriceText(e.target.value);
            const n = Number(e.target.value.replace(/\./g, '').replace(',', '.'));
            setPrice(e.target.value.trim() && !Number.isNaN(n) ? n : undefined);
          }}
          data-testid="warranty-price"
        />
      </label>
      <div className="field">
        <span>Kategorie (für deine Ausgaben)</span>
        <CatChips
          value={category}
          onChange={(c) => {
            setCatTouched(true);
            setCategory(c);
          }}
        />
      </div>
      <label className="field">
        <span>Kaufdatum</span>
        <input className="input" type="date" value={purchased} max={today} onChange={(e) => setPurchased(e.target.value)} />
      </label>
      <div className="field">
        <span>Wie lange Garantie?</span>
        <div className="chips">
          {DURATIONS.map(([m, l]) => (
            <button
              type="button"
              key={m}
              className={`chip ${months === m ? 'on' : ''}`}
              onClick={() => {
                setMonths(m);
                if (m === 0 && !until && purchased) setUntil(warrantyEnd(purchased, 24));
              }}
            >
              {l}
            </button>
          ))}
        </div>
        {months === 0 && <input className="input" type="date" value={until} onChange={(e) => setUntil(e.target.value)} data-testid="warranty-until" />}
        <span className="muted small">In der EU gilt beim Händler mindestens 2 Jahre Gewährleistung.</span>
      </div>

      {end && (
        <div className="series-preview" data-testid="warranty-summary">
          <strong>{expired ? `Garantie ist am ${fmt(end)} abgelaufen` : `Garantie bis ${fmt(end)} (${distance(dayStart(today), end)})`}</strong>
          {!expired && (
            <span className="muted small">
              {c.emoji} kommt am {new Date(remindTs).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })}{' '}
              und erinnert dich.
            </span>
          )}
        </div>
      )}

      <button className="btn btn-primary btn-block" disabled={!valid} onClick={save} data-testid="warranty-save">
        🧾 Garantie merken
      </button>
    </div>
  );
}
