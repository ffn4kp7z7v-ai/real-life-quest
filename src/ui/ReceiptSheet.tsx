// Ein Beleg: einmalige Zahlung oder Kauf mit Garantie – Quittung ansehen, Kategorie aendern, wieder hervorholen.
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../data/db';
import { deletePhoto } from '../data/photos';
import { receiptKey } from '../data/series';
import { dayStart } from '../domain/series';
import { euro, type Receipt, type SpendCat } from '../domain/spend';
import { PhotoPicker, PhotoStrip } from '../photo/PhotoStrip';
import { customerOf } from '../theme';
import { Animal } from './scene/Animal';
import { CatChips } from './TaskForm';

interface Props {
  receipt: Receipt;
  now: number;
  onCategory: (c: SpendCat | undefined) => void;
  onAddPhoto: (file: File) => void;
  /** Kunden wieder in die Schlange holen (z. B. Reklamation, nochmal bezahlen) */
  onReopen?: () => void;
  /** offener Kunde: zum Kunden springen */
  onOpenTask?: () => void;
  onOpenWarranty?: () => void;
}

export function ReceiptSheet({ receipt: r, now, onCategory, onAddPhoto, onReopen, onOpenTask, onOpenWarranty }: Props) {
  const key = r.taskId ?? (r.seriesId ? receiptKey(r.seriesId) : '');
  const photos = useLiveQuery(() => db.photos.where('taskId').equals(key).sortBy('createdAt'), [key]) ?? [];
  const date = new Date(r.date).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const wEnd = r.warrantyUntil ? dayStart(r.warrantyUntil) : undefined;

  return (
    <div className="detail receipt-sheet">
      <div className="detail-hero">
        <Animal id={r.customerId} className="series-animal" />
        <div>
          <div className="muted small">{r.seriesId ? 'Kauf mit Garantie' : r.open ? 'Noch offen' : 'Bezahlt'} · {customerOf(r.customerId).name}</div>
          <div className="detail-order">{r.title}</div>
        </div>
      </div>
      <dl className="facts">
        <dt>{r.seriesId ? 'Gekauft' : r.open ? 'Angelegt' : 'Bezahlt'}</dt>
        <dd>{date}</dd>
        {r.amount !== undefined && (
          <>
            <dt>Betrag</dt>
            <dd>{euro(r.amount)}</dd>
          </>
        )}
        {wEnd !== undefined && (
          <>
            <dt>Garantie bis</dt>
            <dd>
              {new Date(wEnd).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })}
              {wEnd + 86_400_000 < now ? ' (abgelaufen)' : ''}
            </dd>
          </>
        )}
      </dl>

      <div className="field">
        <span>Kategorie</span>
        <CatChips value={r.cat} onChange={onCategory} />
      </div>

      <div className="photo-head">
        <strong>🧾 Quittung {photos.length > 0 && `(${photos.length})`}</strong>
        <PhotoPicker onPick={onAddPhoto} compact />
      </div>
      {photos.length ? (
        <PhotoStrip photos={photos.map((p) => ({ key: p.id, blob: p.blob }))} onDelete={(id) => deletePhoto(id)} />
      ) : (
        <p className="muted small">Noch keine Quittung – fotografier sie, dann findest du sie hier jederzeit wieder.</p>
      )}

      {onOpenWarranty && (
        <button className="btn btn-primary btn-block" onClick={onOpenWarranty}>
          🧾 Garantie-Details
        </button>
      )}
      {onOpenTask && (
        <button className="btn btn-primary btn-block" onClick={onOpenTask}>
          Zum Kunden ›
        </button>
      )}
      {onReopen && (
        <button className="btn btn-ghost btn-block" onClick={onReopen} data-testid="receipt-reopen">
          ↩ Kunden nochmal holen
        </button>
      )}
    </div>
  );
}
