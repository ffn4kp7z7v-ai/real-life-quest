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
  gmail: { ready: boolean; fromBuild: boolean; clientId: string; connected: boolean; lastCheck?: number; busy: boolean };
  onClientId: (id: string) => void;
  onCheck: () => void;
  onDisconnect: () => void;
}

/** Briefkasten: E-Mails einwerfen, am Post-Tag kommen sie als Kunden */
export function MailSheet({ mailbox, mailDay, now, onAdd, onNow, onDelete, onDay, gmail, onClientId, onCheck, onDisconnect }: Props) {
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
      <Postfach gmail={gmail} day={day} onClientId={onClientId} onCheck={onCheck} onDisconnect={onDisconnect} />
    </div>
  );
}

/** Postfach verbinden (Gmail, direkt vom Handy – ohne Server) */
function Postfach({ gmail, day, onClientId, onCheck, onDisconnect }: {
  gmail: Props['gmail'];
  day: string;
  onClientId: (id: string) => void;
  onCheck: () => void;
  onDisconnect: () => void;
}) {
  const [setup, setSetup] = useState(false);
  const [draft, setDraft] = useState(gmail.clientId);
  return (
    <section className="postfach card" data-testid="postfach">
      <h4 className="cal-sub">🔌 Postfach verbinden</h4>
      {gmail.connected ? (
        <>
          <p className="small">
            ✅ <b>Gmail ist verbunden.</b> Am {day} kommt der 📬 Postbote und fragt, ob er nachsehen soll – ich hole nur Rechnungen, Abos und Verträge, keine Werbung.
            {gmail.lastCheck && <> Zuletzt nachgesehen: {new Date(gmail.lastCheck).toLocaleDateString('de-DE')}.</>}
          </p>
          <button className="btn btn-primary btn-block" onClick={onCheck} disabled={gmail.busy} data-testid="gmail-check">
            {gmail.busy ? '⏳ Schaue nach …' : '📬 Jetzt nachsehen'}
          </button>
          <button className="btn btn-ghost btn-small" onClick={onDisconnect} data-testid="gmail-off">
            Trennen
          </button>
        </>
      ) : gmail.ready ? (
        <>
          <p className="small">
            Verbinde dein <b>Gmail</b>: Dann schaue ich einmal pro Woche am Post-Tag nach neuen Rechnungen und Abos. Ich darf nur <b>lesen</b> – nichts senden, nichts löschen.
            Die Mails gehen direkt von Google auf dein Handy, über keinen fremden Server.
          </p>
          <button className="btn btn-primary btn-block" onClick={onCheck} disabled={gmail.busy} data-testid="gmail-connect">
            {gmail.busy ? '⏳ Verbinde …' : 'Mit Google verbinden'}
          </button>
        </>
      ) : (
        <p className="small">
          Bald kann ich selbst in dein Postfach schauen. <b>Gmail</b> ist vorbereitet, es fehlt nur noch eine einmalige, kostenlose Freischaltung bei Google.
          Outlook, GMX und Web.de kommen später.
        </p>
      )}
      {!gmail.fromBuild && (
        <>
          <button className="link-btn small" onClick={() => setSetup(!setup)} data-testid="gmail-setup">
            {setup ? '▲ Einrichtung zuklappen' : '⚙️ Einrichtung für Gmail (einmalig)'}
          </button>
          {setup && (
            <div className="postfach-setup">
              <ol className="small">
                <li>
                  In der <b>Google Cloud Console</b> ein kostenloses Projekt anlegen und die <b>Gmail API</b> aktivieren.
                </li>
                <li>
                  <b>OAuth-Zustimmungsbildschirm</b>: „Extern“, Status „Test“, dich selbst als <b>Testnutzer</b> eintragen.
                </li>
                <li>
                  <b>Anmeldedaten → OAuth-Client-ID → Webanwendung</b>, bei „Autorisierte JavaScript-Quellen“ die Adresse dieser App eintragen:{' '}
                  <code>{location.origin}</code>
                </li>
                <li>Die Client-ID (endet auf „.apps.googleusercontent.com“) hier einfügen:</li>
              </ol>
              <input
                className="input"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="1234-abc.apps.googleusercontent.com"
                data-testid="gmail-client-id"
              />
              <button className="btn btn-small" onClick={() => onClientId(draft)} data-testid="gmail-save">
                Speichern
              </button>
              {draft && !/\.apps\.googleusercontent\.com$/.test(draft.trim()) && <p className="small warn">Das sieht noch nicht nach einer Client-ID aus.</p>}
              <p className="muted small">Kostet nichts. Die Client-ID ist kein Passwort; sie bleibt nur auf diesem Handy.</p>
            </div>
          )}
        </>
      )}
    </section>
  );
}
