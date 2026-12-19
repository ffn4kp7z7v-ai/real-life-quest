import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { db } from '../data/db';
import { deletePhoto } from '../data/photos';
import { Animal } from './scene/Animal';
import { PhotoPicker, PhotoStrip } from '../photo/PhotoStrip';
import { isWaiting, reward } from '../domain/logic';
import { formatDue, formatEuro, formatMoment } from '../domain/format';
import type { Task } from '../domain/types';
import { customerOf, theme } from '../theme';
import { PatienceBar } from './PatienceBar';

interface Props {
  task: Task;
  now: number;
  isFront: boolean;
  onServe: () => void;
  onSnooze: () => void;
  onPin: () => void;
  onRecall: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onAddPhoto: (file: File) => void;
  /** Stammkunde mit Vertrag: Kuendigung vorbereiten */
  onCancelAbo?: () => void;
  /** Brief-Vorlage (Widerspruch, Ratenzahlung …) */
  onLetter?: () => void;
}

export function CustomerSheet({ task, now, isFront, onServe, onSnooze, onPin, onRecall, onEdit, onDelete, onAddPhoto, onCancelAbo, onLetter }: Props) {
  const photos = useLiveQuery(() => db.photos.where('taskId').equals(task.id).sortBy('createdAt'), [task.id]) ?? [];
  const [confirmDelete, setConfirmDelete] = useState(false);
  const c = customerOf(task.customerId);
  const waiting = isWaiting(task, now);
  const r = reward(task, now);

  return (
    <div className="detail">
      <div className="detail-hero">
        <Animal id={task.customerId} className="detail-animal" />
        <div>
          <div className="muted small">{c.name} kommt wegen</div>
          <div className="detail-order">
            {theme.kindIcons[task.kind]} {task.title}
          </div>
        </div>
      </div>

      <dl className="facts">
        <dt>Art</dt>
        <dd>{theme.kindLabels[task.kind]}</dd>
        <dt>Frist</dt>
        <dd>{formatDue(task.dueAt, now)}</dd>
        {task.amount !== undefined && (
          <>
            <dt>Betrag</dt>
            <dd>{formatEuro(task.amount)}</dd>
          </>
        )}
        {task.status === 'weg' && task.snoozedUntil && (
          <>
            <dt>Kommt zurück</dt>
            <dd>{formatMoment(task.snoozedUntil, now)}</dd>
          </>
        )}
        {task.snoozeCount > 0 && (
          <>
            <dt>Weggeschickt</dt>
            <dd>{task.snoozeCount}×</dd>
          </>
        )}
        {waiting && (
          <>
            <dt>Belohnung jetzt</dt>
            <dd>
              {r.total} {theme.currency.emoji}{' '}
              <span className="muted small">
                ({r.base} + {r.tip} Trinkgeld)
              </span>
            </dd>
          </>
        )}
      </dl>

      {task.note && (
        <>
          <div className="note-head">{task.note.startsWith('📌') ? 'Das steht im Brief' : 'Notiz'}</div>
          <p className="note">{task.note}</p>
        </>
      )}

      <div className="photo-section">
        <div className="photo-head">
          <strong>Fotos {photos.length > 0 && `(${photos.length})`}</strong>
          <PhotoPicker onPick={onAddPhoto} compact />
        </div>
        <PhotoStrip photos={photos.map((p) => ({ key: p.id, blob: p.blob }))} onDelete={(id) => deletePhoto(id)} />
      </div>

      {task.status !== 'erledigt' && <PatienceBar task={task} now={now} />}

      <div className="actions">
        {waiting && (
          <button className="btn btn-serve" onClick={onServe}>
            ✓ Bedienen
          </button>
        )}
        {waiting && (
          <button className="btn btn-snooze" onClick={onSnooze}>
            {theme.away.icon} Wegschicken
          </button>
        )}
        {waiting && !isFront && (
          <button className="btn" onClick={onPin}>
            ⬆ Ans Fenster holen
          </button>
        )}
        {task.status === 'weg' && !waiting && (
          <button className="btn btn-primary" onClick={onRecall}>
            ↩ Jetzt zurückholen
          </button>
        )}
        {onCancelAbo && (
          <button className="btn btn-cancel-abo" onClick={onCancelAbo}>
            ✂️ Abo kündigen
          </button>
        )}
        {onLetter && task.status !== 'erledigt' && (
          <button className="btn" onClick={onLetter} data-testid="btn-letter">
            ✉️ Brief-Vorlage
          </button>
        )}
        <button className="btn" onClick={onEdit}>
          ✎ Bearbeiten
        </button>
        {confirmDelete ? (
          <button className="btn btn-danger" onClick={onDelete}>
            Wirklich löschen?
          </button>
        ) : (
          <button className="btn btn-ghost" onClick={() => setConfirmDelete(true)}>
            🗑 Löschen
          </button>
        )}
      </div>
    </div>
  );
}
