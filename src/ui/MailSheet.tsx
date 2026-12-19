import { useState } from 'react';
import { mailToDraft, parseEml, parsePasted } from '../domain/mail';
import { WEEKDAY_NAMES } from '../domain/helpers';
import type { Task, TaskDraft } from '../domain/types';
import { formatEuro } from '../domain/format';
import { customerOf, theme } from '../theme';
import { Animal } from './scene/Animal';

interface Props {
  mailbox: Task[];
  mailDay: number;
  now: number;
  onAdd: (drafts: TaskDraft[]) => void;
  onNow: () => void;
  onDelete: (id: string) => void;
  onDay: () => void;
}

/** Briefkasten: E-Mails einwerfen, am Post-Tag kommen sie als Kunden */
export function MailSheet({ mailbox, mailDay, now, onAdd, onNow, onDelete, onDay }: Props) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const day = WEEKDAY_NAMES[mailDay - 1];
  const host = theme.customers[3 % theme.customers.length];

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    const drafts: TaskDraft[] = [];
    for (const f of Array.from(files)) drafts.push(mailToDraft(parseEml(await f.text()), now));
    setBusy(false);
    onAdd(drafts);
  };

  return (
    <div className="detail setup mail-sheet" data-testid="mail-sheet">
      <div className="setup-hero">
        <Animal id={host.id} className="setup-animal" />
        <p className="setup-say">
          <strong>{customerOf(host.id).name}:</strong> Wirf hier Rechnungs- und Abo-Mails ein. Am <b>{day}</b> bringe ich sie dir alle auf einmal ans Fenster –
          dann arbeitest du sie in Ruhe ab.
        </p>
      </div>

      <label className="field">
        <span>E-Mail einfügen</span>
        <textarea
          className="input mail-text"
          rows={5}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={'In der Mail-App: Text markieren → Kopieren → hier einfügen.\nVon:, Betreff:, Betrag und Frist erkenne ich selbst.'}
          data-testid="mail-text"
        />
      </label>
      <button
        className="btn btn-primary btn-block"
        disabled={text.trim().length < 15}
        onClick={() => {
          onAdd([mailToDraft(parsePasted(text), now)]);
          setText('');
        }}
        data-testid="mail-add"
      >
        📬 Einwerfen
      </button>
      <label className="btn btn-ghost btn-block file-btn">
        📎 E-Mail-Dateien (.eml) einwerfen
        <input type="file" accept=".eml,message/rfc822" multiple hidden disabled={busy} onChange={(e) => void addFiles(e.target.files)} data-testid="mail-file" />
      </label>

      <h4 className="cal-sub">
        📬 Im Briefkasten ({mailbox.length}) · kommt am {day}{' '}
        <button className="link-btn" onClick={onDay}>
          ändern
        </button>
      </h4>
      {mailbox.length === 0 ? (
        <p className="muted small">Noch leer.</p>
      ) : (
        <>
          <ul className="list">
            {mailbox.map((t) => (
              <li key={t.id} className="card list-item" data-testid="mail-row">
                <span className="list-main">
                  <span className="list-emoji">{theme.kindIcons[t.kind]}</span>
                  <span className="list-text">
                    <strong>{t.title}</strong>
                    <span className="muted small">
                      {t.amount !== undefined && formatEuro(t.amount)}
                      {t.amount !== undefined && t.dueAt && ' · '}
                      {t.dueAt && `Frist ${new Date(t.dueAt).toLocaleDateString('de-DE')}`}
                    </span>
                  </span>
                </span>
                <button className="icon-btn" onClick={() => onDelete(t.id)} aria-label="Aus dem Briefkasten nehmen">
                  🗑
                </button>
              </li>
            ))}
          </ul>
          <button className="btn btn-ghost btn-block" onClick={onNow} data-testid="mail-now">
            ⏩ Nicht warten – alle jetzt ans Fenster
          </button>
        </>
      )}
      <p className="muted small mail-later">
        🔌 Bald: Postfach verbinden, dann schaue ich einmal pro Woche selbst nach neuen Rechnungen und Abos.
      </p>
    </div>
  );
}
