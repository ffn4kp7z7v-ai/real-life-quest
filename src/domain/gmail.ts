// Gmail direkt vom Handy abrufen – ohne eigenen Server.
// Anmeldung mit "Google Identity Services" (Token nur im Arbeitsspeicher, ca. 1 Stunde gueltig),
// danach liest die App ueber die Gmail-API nur passende Mails (Rechnungen, Abos, Vertraege).
// Es wird nichts gesendet, geloescht oder veraendert (nur Leserecht).
import type { Mail } from './mail';

export const GMAIL_SCOPE = 'https://www.googleapis.com/auth/gmail.readonly';
const API = 'https://gmail.googleapis.com/gmail/v1/users/me';

/** Suchbegriffe: nur Post, die nach Papierkram aussieht – keine Werbung, keine sozialen Netzwerke */
export const GMAIL_QUERY =
  '(rechnung OR invoice OR abo OR abonnement OR vertrag OR mahnung OR zahlungserinnerung OR beitrag OR lastschrift OR kündigung OR kuendigung OR bestellbestätigung OR quittung OR bescheid OR frist) -category:promotions -category:social';

/** Client-ID aus dem Build (GitHub-Variable) oder vom Handy (Einstellungen) */
export function gmailClientId(fromSettings?: string): string | undefined {
  const env = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim();
  const id = (fromSettings?.trim() || env || '').trim();
  return /\.apps\.googleusercontent\.com$/.test(id) ? id : undefined;
}

interface TokenResponse {
  access_token?: string;
  error?: string;
}
interface TokenClient {
  requestAccessToken: (o?: { prompt?: string }) => void;
}
declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (c: { client_id: string; scope: string; callback: (r: TokenResponse) => void; error_callback?: (e: { type: string }) => void }) => TokenClient;
        };
      };
    };
  }
}

let script: Promise<void> | undefined;
/** Google-Anmeldeskript erst laden, wenn man wirklich verbinden will */
function loadGis(): Promise<void> {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  script ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      script = undefined;
      reject(new Error('Google-Anmeldung konnte nicht geladen werden (offline?)'));
    };
    document.head.appendChild(s);
  });
  return script;
}

let token: { value: string; until: number } | undefined;

/** Zugang holen. Muss direkt nach einem Tipp passieren (Google oeffnet ein Fenster). */
export async function gmailToken(clientId: string, fresh = false): Promise<string> {
  if (!fresh && token && token.until > Date.now()) return token.value;
  await loadGis();
  return new Promise((resolve, reject) => {
    const client = window.google!.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: GMAIL_SCOPE,
      callback: (r) => {
        if (!r.access_token) return reject(new Error(r.error === 'access_denied' ? 'Zugriff nicht erlaubt' : r.error || 'Anmeldung abgebrochen'));
        token = { value: r.access_token, until: Date.now() + 55 * 60 * 1000 };
        resolve(r.access_token);
      },
      error_callback: (e) => reject(new Error(e.type === 'popup_closed' ? 'Anmeldefenster geschlossen' : 'Anmeldung fehlgeschlagen')),
    });
    client.requestAccessToken({ prompt: '' });
  });
}

export function gmailDisconnect(): void {
  token = undefined;
}

async function get<T>(path: string, at: string): Promise<T> {
  const r = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${at}` } });
  if (r.status === 401) {
    token = undefined;
    throw new Error('Anmeldung abgelaufen – bitte nochmal verbinden');
  }
  if (!r.ok) throw new Error(`Gmail antwortet nicht (${r.status})`);
  return r.json() as Promise<T>;
}

interface Part {
  mimeType?: string;
  headers?: { name: string; value: string }[];
  body?: { data?: string };
  parts?: Part[];
}

function b64url(s: string): string {
  try {
    const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
    return new TextDecoder('utf-8').decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  } catch {
    return '';
  }
}

function textOf(p: Part, want: string): string | undefined {
  if (p.mimeType === want && p.body?.data) return b64url(p.body.data);
  for (const c of p.parts ?? []) {
    const t = textOf(c, want);
    if (t) return t;
  }
  return undefined;
}

const stripHtml = (h: string) =>
  h
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
    .replace(/<br\s*\/?>|<\/(p|div|tr|li|h\d)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&euro;/g, '€');

export interface GmailMail extends Mail {
  id: string;
}

/** Neue passende Mails seit `since` (hoechstens `max`), ohne die schon bekannten */
export async function fetchGmail(at: string, since: number, known: Set<string>, max = 25): Promise<GmailMail[]> {
  const after = Math.floor(since / 1000);
  const q = encodeURIComponent(`${GMAIL_QUERY} after:${after}`);
  const list = await get<{ messages?: { id: string }[] }>(`/messages?q=${q}&maxResults=${max}`, at);
  const out: GmailMail[] = [];
  for (const { id } of list.messages ?? []) {
    if (known.has(`gmail:${id}`)) continue;
    const m = await get<{ id: string; internalDate?: string; payload: Part }>(`/messages/${id}?format=full`, at);
    const h = (n: string) => m.payload.headers?.find((x) => x.name.toLowerCase() === n)?.value;
    const plain = textOf(m.payload, 'text/plain');
    const html = plain ? undefined : textOf(m.payload, 'text/html');
    out.push({
      id: `gmail:${m.id}`,
      subject: h('subject'),
      from: h('from')?.replace(/\s*<[^>]+>/, '').replace(/"/g, '').trim(),
      date: m.internalDate ? Number(m.internalDate) : undefined,
      body: (plain ?? (html ? stripHtml(html) : '')).trim().slice(0, 20000),
    });
  }
  return out;
}
