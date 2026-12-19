import { SceneFilters } from './ui/scene/SceneFilters';
import { useLiveQuery } from 'dexie-react-hooks';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { db } from './data/db';
import {
  completeTask,
  createTask,
  addBonus,
  addHelperTask,
  addMailTasks,
  emptyMailbox,
  pinTasks,
  addTutorialTask,
  clearPracticeTasks,
  clearTutorialTasks,
  resetAll,
  deleteTask,
  pinTask,
  recallTask,
  reopenTask,
  snoozeTask,
  updateTask,
  wakeReturned,
  setTaskCategory,
} from './data/tasks';
import { DAY, isWaiting, sortQueue } from './domain/logic';
import type { Task, TaskDraft } from './domain/types';
import { addPhotos, type PendingPhoto } from './data/photos';
import { PhotoPicker, PhotoStrip } from './photo/PhotoStrip';
import { RedactEditor, type RedactResult } from './photo/RedactEditor';
import { mergeExtractions, type Extraction } from './domain/extract';
import { addCustomSeries, addSeries, addWarrantySeries, deleteSeries, receiptKey, syncSeries, updateSeries } from './data/series';
import { muell2027 } from './data/plans/muell-2027';
import { AddSeriesSheet, SeriesSheet, type NewSeries } from './ui/SeriesSheet';
import { useSettings } from './data/settings';
import { SettingsSheet } from './ui/SettingsSheet';
import { customerOf, pickStable, setTheme, theme } from './theme';
import { ThemeSheet } from './ui/ThemeSheet';
import { Animal } from './ui/scene/Animal';
import { CafeScreen, type LeaveEffect } from './ui/CafeScreen';
import { CustomerSheet } from './ui/CustomerSheet';
import { JungleScreen } from './ui/JungleScreen';
import { KasseScreen } from './ui/KasseScreen';
import { ReceiptSheet } from './ui/ReceiptSheet';
import { receiptsOf } from './domain/spend';
import { Sheet } from './ui/Sheet';
import { SnoozeSheet } from './ui/SnoozeSheet';
import { TaskForm } from './ui/TaskForm';
import { WarrantySetup } from './ui/WarrantySetup';
import { CalendarSheet, buildEntries } from './ui/CalendarSheet';
import { DecoShop } from './ui/DecoShop';
import { WaitingSheet } from './ui/WaitingSheet';
import { StatsSheet } from './ui/StatsSheet';
import { statsOf } from './domain/stats';
import { activeContracts, aboCheckDue, isHelper, planDue, planPicks, postDue } from './domain/helpers';
import { AboCheckView, PlanView } from './ui/HelperSheet';
import { LetterSheet } from './ui/LetterSheet';
import { MailSheet } from './ui/MailSheet';
import { fetchGmail, gmailClientId, gmailDisconnect, gmailToken } from './domain/gmail';
import { inMailbox, mailToDraft, nextMailDay, parsePasted } from './domain/mail';
import { perMonth } from './domain/stats';
import type { Special } from './ui/CafeScreen';
import { badgeOf, isBonus, newlyEarned, weekKey, type Ctx, type Earned } from './domain/rewards';
import { BadgeShelf, QuestList, RewardPop } from './ui/Rewards';
import { arrange, decoOfScene, freePlace, placesFor, thingsOf, type Fixture } from './domain/deco';
import { moveDeco, removeDeco } from './data/deco';
import { WasteSetup } from './ui/WasteSetup';
import { PaymentSetup, type NewPayment } from './ui/PaymentSetup';
import { CancelSheet } from './ui/CancelSheet';
import { Coach, TUT, TUT_STEPS, type CoachAction } from './ui/Tutorial';
import type { Occurrence, Warranty } from './domain/series';
import { canCancel } from './domain/series';
import type { ReactNode } from 'react';

type Tab = 'cafe' | 'dschungel' | 'kasse';
type SheetState =
  | { type: 'new' }
  | { type: 'edit'; id: string }
  | { type: 'detail'; id: string }
  | { type: 'snooze'; id: string }
  | { type: 'series'; id: string }
  | { type: 'addSeries' }
  | { type: 'settings' }
  | { type: 'calendar' }
  | { type: 'shop' }
  | { type: 'waiting' }
  | { type: 'theme' }
  | { type: 'waste' }
  | { type: 'payment' }
  | { type: 'warranty' }
  | { type: 'cancel'; seriesId: string; practice?: boolean }
  | { type: 'receipt'; key: string }
  | { type: 'stats' }
  | { type: 'helper'; id: string }
  | { type: 'letter'; id: string }
  | { type: 'mail' }
  | null;

type PhotoTarget = { kind: 'new' } | { kind: 'newPage' } | { kind: 'task'; taskId: string };

interface NewCustomer {
  /** Fotos mit ihrer jeweiligen Auswertung (undefined = ohne Texterkennung) */
  photos: (PendingPhoto & { key: string; extraction?: Extraction })[];
  formKey: number;
}

const emptyNew = (): NewCustomer => ({ photos: [], formKey: Date.now() });

/** Aktuelle Zeit, alle 30 s aktualisiert – Geduld und Rueckkehr haengen davon ab. */
function useNow(intervalMs = 30_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = window.setInterval(tick, intervalMs);
    const onVisible = () => document.visibilityState === 'visible' && tick();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [intervalMs]);
  return now;
}

export default function App() {
  const now = useNow();
  const [tab, setTab] = useState<Tab>('cafe');
  const [sheet, setSheet] = useState<SheetState>(null);
  const [settings, updateSettings] = useSettings();
  // gewaehlten Laden fuer dieses Rendern setzen (alle Bausteine lesen `theme`)
  setTheme(settings.theme);
  useEffect(() => {
    document.body.style.background = theme.colors['--c-bg'];
  }, [settings.theme]);
  const [effect, setEffect] = useState<LeaveEffect | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const effectTimer = useRef<number | undefined>(undefined);
  const toastTimer = useRef<number | undefined>(undefined);

  const [photoJob, setPhotoJob] = useState<{ file: File; target: PhotoTarget } | null>(null);
  const [newCustomer, setNewCustomer] = useState<NewCustomer>(emptyNew);

  const tasks = useLiveQuery(() => db.tasks.toArray(), []);
  const seriesList = useLiveQuery(() => db.series.toArray(), []) ?? [];
  const deco = useLiveQuery(() => db.deco.toArray(), []) ?? [];
  const photoTaskIds = useLiveQuery(() => db.photos.orderBy('taskId').keys(), []);
  const photoCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const id of photoTaskIds ?? []) m.set(String(id), (m.get(String(id)) ?? 0) + 1);
    return m;
  }, [photoTaskIds]);

  // Belege: einmalige Zahlungen und Garantie-Kaeufe
  const receipts = useMemo(() => receiptsOf(tasks ?? [], seriesList), [tasks, seriesList]);

  // Zurueckkehrende Kunden wieder in die Schlange stellen, Stammkunden anstellen
  useEffect(() => {
    (async () => {
      const { n, mail } = await wakeReturned(now);
      const { arrived, last } = await syncSeries(now);
      if (mail > 0) showToast(`📬 Post-Tag! ${mail === 1 ? 'Eine E-Mail steht' : `${mail} E-Mails stehen`} am Fenster.`);
      else if (arrived > 0 && last) {
        const c = customerOf(last.customerId);
        showToast(arrived > 1 ? `🛎 ${arrived} Stammkunden sind da!` : `${c.emoji} ${c.name} ist da: ${last.title}`);
      }
      else if (n > 0) showToast(n === 1 ? `🐾 Ein Kunde ist ${theme.awayPlace.replace(/^im /, 'aus dem ').replace(/^in der /, 'aus der ')} zurück!` : `🐾 ${n} Kunden sind zurück!`);
    })();
  }, [now]);

  const { queue, away, done, mailbox } = useMemo(() => {
    const all = tasks ?? [];
    return {
      queue: sortQueue(all.filter((t) => isWaiting(t, now))),
      away: all
        .filter((t) => t.status === 'weg' && !isWaiting(t, now) && !inMailbox(t))
        .sort((a, b) => (a.snoozedUntil ?? 0) - (b.snoozedUntil ?? 0)),
      done: all.filter((t) => t.status === 'erledigt'),
      mailbox: all.filter(inMailbox),
    };
  }, [tasks, now]);

  // Fuer den Tischkalender: Ueberfaelliges und Termine der naechsten 7 Tage
  const soon = useMemo(
    () => buildEntries(tasks ?? [], seriesList, now).filter((e) => e.overdue || (e.ts > now && e.ts < now + 7 * DAY)).length,
    [tasks, seriesList, now],
  );

  const earned = done.reduce((s, t) => s + (t.coinsEarned ?? 0), 0);
  // Im Glas: verdient minus fuer Deko ausgegeben
  const coins = earned - deco.reduce((s, d) => s + d.price, 0);

  // Einrichtung: was steht wo
  const [editing, setEditing] = useState(false);
  const [focus, setFocus] = useState<{ id: string; key: number }>();
  const places = useMemo(() => placesFor(settings.buttonSide), [settings.buttonSide]);
  // jeder Laden ist eigen eingerichtet: hier nur die Deko dieses Ladens
  const shopDeco = useMemo(() => decoOfScene(deco, theme.scene), [deco, settings.theme]); // eslint-disable-line react-hooks/exhaustive-deps
  const arrangement = useMemo(() => arrange(thingsOf(shopDeco, settings.layout), places), [shopDeco, settings.layout, places]);

  /** Teil auf einen Platz stellen; steht dort schon etwas, tauschen beide */
  const moveThing = async (key: string, to: string) => {
    const from = [...arrangement].find(([, k]) => k === key)?.[0];
    const other = arrangement.get(to);
    const layout = { ...settings.layout };
    const put = async (k: string, place: string) => {
      if (k.startsWith('x:')) layout[k.slice(2) as Fixture] = place;
      else await moveDeco(k.slice(2), place);
    };
    // alle festen Teile mit ihrem aktuellen Platz merken, damit nichts verrutscht
    for (const [p, k] of arrangement) if (k.startsWith('x:')) layout[k.slice(2) as Fixture] = p;
    await put(key, to);
    if (other && from) await put(other, from);
    updateSettings({ layout });
  };

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const playEffect = (e: Omit<LeaveEffect, 'key'>) => {
    setEffect({ ...e, key: Date.now() });
    window.clearTimeout(effectTimer.current);
    effectTimer.current = window.setTimeout(() => setEffect(null), 1300);
  };

  const byId = (id: string) => tasks?.find((t) => t.id === id);

  const serve = async (t: Task) => {
    setSheet(null);
    setTab('cafe');
    const r = await completeTask(t.id);
    if (r) {
      playEffect({
        kind: 'served',
        customerId: t.customerId,
        line: pickStable(theme.servedLines, t.id),
        coins: r.total,
        tip: r.tip,
      });
      navigator.vibrate?.(30);
    }
  };

  const snooze = async (t: Task, until: number) => {
    setSheet(null);
    const wasFront = queue[0]?.id === t.id;
    await snoozeTask(t.id, until);
    if (wasFront && tab === 'cafe') {
      playEffect({ kind: 'snoozed', customerId: t.customerId, line: pickStable(theme.snoozedLines, t.id) });
    } else {
      showToast(theme.away.toast);
    }
  };

  const submitNew = async (d: TaskDraft) => {
    const photos = newCustomer.photos;
    setSheet(null);
    setTab('cafe');
    const task = await createTask(d, photos.length ? 'photo' : 'manual');
    if (photos.length) await addPhotos(task.id, photos.map(({ blob, width, height }) => ({ blob, width, height })));
    setNewCustomer(emptyNew());
    showToast('🚪 Ein neuer Kunde stellt sich an!');
  };

  const onPhotoDone = async ({ photo, extraction }: RedactResult) => {
    const job = photoJob;
    setPhotoJob(null);
    if (!job) return;
    const item = { ...photo, key: `${Date.now()}`, extraction };
    if (job.target.kind === 'task') {
      await addPhotos(job.target.taskId, [photo]);
      showToast('📷 Foto hinzugefügt');
    } else if (job.target.kind === 'new') {
      setNewCustomer({ photos: [item], formKey: Date.now() });
      setSheet({ type: 'new' });
    } else {
      setNewCustomer((n) => ({ ...n, photos: [...n.photos, item] }));
    }
  };

  // Bei jeder Aenderung der Fotos (neu, geloescht) neu auswerten
  const autoFill = useMemo(() => mergeExtractions(newCustomer.photos.map((p) => p.extraction)), [newCustomer.photos]);

  const newPhotoTop = (
    <div className="photo-section">
      {newCustomer.photos.length > 0 && autoFill && (
        <div className="assist" data-testid="assist">
          <Animal id={theme.customers[2 % theme.customers.length].id} className="animal assist-animal" />
          <div className="assist-bubble">
            <b>Ich hab den Brief gelesen 🔍</b>
            <ul>
              {autoFill.found.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <span>Passt das? Dann stell ich den Kunden gleich an.</span>
            <button type="submit" className="btn btn-primary btn-small" data-testid="assist-ok">
              ✓ Passt – anstellen
            </button>
            <small className="muted">Sonst unten kurz ändern.</small>
          </div>
        </div>
      )}
      {newCustomer.photos.length > 0 && !autoFill && (
        <p className="found">Auf dem Foto wurde kein Text erkannt – bitte kurz eintippen.</p>
      )}
      <PhotoStrip
        photos={newCustomer.photos.map((p) => ({ key: p.key, blob: p.blob }))}
        onDelete={(key) => setNewCustomer((n) => ({ ...n, photos: n.photos.filter((p) => p.key !== key) }))}
      />
      <div className="photo-head">
        <span className="muted small">
          {newCustomer.photos.length ? 'Weitere Seite?' : 'Brief abfotografieren statt tippen:'}
        </span>
        <PhotoPicker onPick={(file) => setPhotoJob({ file, target: { kind: 'newPage' } })} compact />
      </div>
      {newCustomer.photos.length === 0 && (
        <button type="button" className="suggest-row" onClick={() => setSheet({ type: 'warranty' })} data-testid="suggest-warranty">
          <span className="list-emoji">🧾</span>
          <span className="list-text">
            <strong>Quittung mit Garantie?</strong>
            <span className="muted small">Hochladen – ich erinnere dich, bevor die Garantie abläuft</span>
          </span>
          <span aria-hidden="true">›</span>
        </button>
      )}
    </div>
  );

  const submitEdit = async (id: string, d: TaskDraft) => {
    await updateTask(id, d);
    setSheet({ type: 'detail', id });
  };

  // ---------- Stammkunden einrichten ----------
  // Stammkunde selbst angelegt (Stammkunden-Formular oder "Neuer Kunde" → wiederkehrend)
  const createSeries = async (n: NewSeries) => {
    const s = await addCustomSeries(n);
    await syncSeries(Date.now());
    if (tutOn && step === TUT.muell) setStep(TUT.abo);
    setSheet({ type: 'series', id: s.id });
    showToast(`${customerOf(s.customerId).emoji} „${n.title}“ ist jetzt Stammkunde!`);
  };

  // Quittung mit Garantie: Kunde kommt eine Woche vor Ablauf
  const saveWarranty = async (w: Warranty, receipt: PendingPhoto | undefined, customerId: string) => {
    const s = await addWarrantySeries(w, receipt, customerId);
    await syncSeries(Date.now());
    showToast(`${customerOf(s.customerId).emoji} Garantie für ${w.item} gemerkt – ich komme eine Woche vorher!`);
    if (tutOn && step === TUT.garantie) {
      setSheet(null);
      setStep(TUT.foto);
    } else setSheet({ type: 'series', id: s.id });
  };

  const saveWaste = async (name: string, occ: Occurrence[]) => {
    const s = await addSeries(name, occ);
    await syncSeries(Date.now());
    setSheet(null);
    showToast(`${theme.regular.emoji} ${theme.regular.name} ist jetzt Stammkunde!`);
    if (tutOn && step === TUT.muell) setStep(TUT.abo);
    return s;
  };

  const savePayment = async (p: NewPayment) => {
    const s = await addCustomSeries({
      title: p.title,
      rule: p.rule,
      timing: 'vortag',
      remindHour: 18,
      contract: p.contract,
      customerId: tutOn && step === TUT.abo ? tutCustomer(2) : undefined,
    });
    await syncSeries(Date.now());
    showToast(`${customerOf(s.customerId).emoji} ${p.contract.provider} ist jetzt Stammkunde!`);
    if (tutOn && step === TUT.abo) {
      setSheet(null);
      setTutAbo(s.id);
      setStep(TUT.aboKuendigen);
    } else setSheet({ type: 'series', id: s.id });
  };

  /** Wiederkehrende Kunden, die man kuendigen kann (Muell, Miete, Garantie nicht) */
  const cancelable = useMemo(() => {
    const ids = new Set(seriesList.filter(canCancel).map((x) => x.id));
    return (t: Task) => {
      const sid = t.seriesKey?.split('|')[0];
      return sid && ids.has(sid) ? sid : undefined;
    };
  }, [seriesList]);

  // ---------- Tutorial ----------
  const tutOn = !settings.tutorialDone;
  const step = settings.tutorialStep;
  const [tutAbo, setTutAbo] = useState<string>();
  const creating = useRef<string | undefined>(undefined);
  function setStep(n: number) {
    updateSettings(n >= TUT_STEPS ? { tutorialDone: true, tutorialStep: 0 } : { tutorialStep: n });
  }
  function tutCustomer(i: number) {
    return theme.customers[i % theme.customers.length].id;
  }
  const tutTask = (name: string) => tasks?.find((t) => t.source === `tutorial:${name}`);
  const halloTask = tutTask('hallo');
  const wegTask = tutTask('weg');

  // Uebungskunden anstellen und Fortschritt erkennen
  useEffect(() => {
    if (!tutOn || tasks === undefined) return;
    const run = async (name: string, title: string, cust: string, next: number) => {
      const t = tasks.find((x) => x.source === `tutorial:${name}`);
      if (!t) {
        if (creating.current === name) return;
        creating.current = name;
        await addTutorialTask(name, title, cust);
        setTab('cafe');
      } else if (t.status === 'erledigt') setStep(next);
    };
    if (step === TUT.hallo) void run('hallo', 'Hallo sagen 👋', tutCustomer(0), TUT.weg);
    if (step === TUT.weg) void run('weg', 'Später wiederkommen', tutCustomer(1), TUT.muell);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tutOn, step, tasks]);

  // weggeschickte Uebungskunden kommen nach ein paar Sekunden zurueck
  const tutAway = tasks?.find((t) => t.source.startsWith('tutorial:') && t.status === 'weg')?.id;
  useEffect(() => {
    if (!tutOn || !tutAway) return;
    const id = window.setTimeout(async () => {
      await recallTask(tutAway);
      showToast('🐾 Da ist er schon wieder!');
    }, 5000);
    return () => window.clearTimeout(id);
  }, [tutOn, tutAway, showToast]);

  // ---------- Belohnungen: Auszeichnungen und Wochen-Aufgaben ----------
  const ownedRewards = useMemo(() => new Set((tasks ?? []).filter(isBonus).map((t) => t.source)), [tasks]);
  const badgeIds = useMemo(
    () => new Set([...ownedRewards].filter((x) => x.startsWith('bonus:')).map((x) => x.slice(6))),
    [ownedRewards],
  );
  const rewardCtx: Ctx = useMemo(
    () => ({
      tasks: (tasks ?? []).filter((t) => !t.source.startsWith('tutorial') && !isBonus(t)),
      series: seriesList,
      photoIds: new Set(photoCounts.keys()),
      now,
    }),
    [tasks, seriesList, photoCounts, now],
  );
  const [party, setParty] = useState<Earned[]>([]);
  const awarding = useRef(new Set<string>());
  const grant = useCallback(async (list: Earned[]) => {
    const fresh = list.filter((e) => !awarding.current.has(e.source));
    if (!fresh.length) return;
    fresh.forEach((e) => awarding.current.add(e.source));
    for (const e of fresh) await addBonus(e.title, e.coins, e.source);
    setParty((p) => [...p, ...fresh]);
    navigator.vibrate?.([30, 60, 30]);
  }, []);
  useEffect(() => {
    if (tutOn || tasks === undefined || photoTaskIds === undefined) return;
    void grant(newlyEarned(rewardCtx, ownedRewards));
  }, [rewardCtx, ownedRewards, tutOn, grant]); // eslint-disable-line react-hooks/exhaustive-deps
  /** Auszeichnung fuer ein Ereignis (z. B. erste Brief-Vorlage) */
  const awardBadge = (id: string) => {
    const b = badgeOf(id);
    if (!b || tutOn || ownedRewards.has(`bonus:${id}`)) return;
    void grant([{ source: `bonus:${id}`, title: `🏅 ${b.name}`, coins: b.coins, emoji: b.emoji, badge: b }]);
  };

  // Android: E-Mail aus der Mail-App "teilen" -> landet im Briefkasten
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (!q.has('share')) return;
    const text = [q.get('title') ? `Betreff: ${q.get('title')}` : '', q.get('text') ?? '', q.get('url') ?? ''].filter(Boolean).join('\n');
    window.history.replaceState(null, '', window.location.pathname);
    if (text.trim().length < 10) return;
    void addMailTasks([mailToDraft(parsePasted(text), Date.now())], nextMailDay(Date.now(), settings.mailDay)).then(() =>
      showToast('📬 E-Mail eingeworfen – sie kommt am Post-Tag!'),
    );
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- Helfer-Kunden: Wochen-Kunde und Abo-Check ----------
  useEffect(() => {
    if (tutOn || tasks === undefined) return;
    void (async () => {
      const wk = planDue(tasks, now, settings.planDay);
      if (wk && (await addHelperTask(`helper:plan:${wk}`, 'Dein Wochenplan', planPicks(tasks).map((t) => t.id))))
        showToast('🌅 Der Wochen-Kunde ist da!');
      const gm = settings.gmail;
      const pk = gm?.connected && gmailClientId(gm.clientId) ? postDue(tasks, now, settings.mailDay, gm.lastCheck) : undefined;
      if (pk && (await addHelperTask(`helper:post:${pk}`, 'Post-Tag'))) showToast('📬 Post-Tag! Der Postbote ist da.');
      const mk = aboCheckDue(tasks, seriesList, now);
      if (mk && (await addHelperTask(`helper:abo:${mk}`, 'Abo-Check'))) showToast('✂️ Zeit für den Abo-Check!');
    })();
  }, [now, tutOn, tasks === undefined, seriesList.length, settings.planDay]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- Postfach (Gmail) abrufen: direkt vom Handy, ohne Server ----------
  const [mailBusy, setMailBusy] = useState(false);
  const checkMailbox = async (helper?: Task) => {
    const clientId = gmailClientId(settings.gmail?.clientId);
    if (!clientId) return setSheet({ type: 'mail' });
    setMailBusy(true);
    try {
      const at = await gmailToken(clientId);
      const since = settings.gmail?.lastCheck ?? Date.now() - 14 * DAY;
      const known = new Set((tasks ?? []).map((t) => t.extId).filter((x): x is string => !!x));
      const mails = await fetchGmail(at, since, known);
      const postDay = new Date().getDay() === settings.mailDay % 7;
      // am Post-Tag (oder beim Postboten) gleich ans Fenster, sonst in den Briefkasten bis zum Post-Tag
      const until = helper || postDay ? Date.now() - 1 : nextMailDay(Date.now(), settings.mailDay);
      await addMailTasks(mails.map((m) => ({ ...mailToDraft(m, Date.now()), extId: m.id })), until);
      updateSettings({ gmail: { ...settings.gmail, connected: true, lastCheck: Date.now() } });
      if (helper) await serve(helper);
      showToast(mails.length ? `📬 ${mails.length} neue ${mails.length === 1 ? 'Mail' : 'Mails'} gefunden!` : '📭 Keine neue Papierkram-Post – super!');
    } catch (e) {
      showToast(`📭 ${(e as Error).message}`);
    } finally {
      setMailBusy(false);
    }
  };

  const specialOf = (t: Task): Special | undefined => {
    if (t.source.startsWith('helper:plan:')) {
      const picks = (t.picks ?? []).map((id) => tasks?.find((x) => x.id === id)).filter((x): x is Task => !!x);
      return {
        serveLabel: '✓ Abgemacht!',
        speech: picks.length ? (
          <>
            <p>Guten Morgen! Das ist dein Plan für diese Woche:</p>
            <ol className="bubble-plan">
              {picks.map((x) => (
                <li key={x.id} className={x.status === 'erledigt' ? 'is-done' : ''}>
                  {x.status === 'erledigt' ? '✅ ' : ''}
                  {x.title}
                </li>
              ))}
            </ol>
            <p className="bubble-gist">Alle geschafft = +20 {theme.currency.emoji} extra!</p>
          </>
        ) : (
          <p>Guten Morgen! Diese Woche ist nichts offen – genieß die Ruhe! 🌴</p>
        ),
      };
    }
    if (t.source.startsWith('helper:post:'))
      return {
        serveLabel: '✓ Ja, bitte',
        speech: <p>Post-Tag! 📬 Soll ich in deinem Postfach nach neuen Rechnungen, Abos und Verträgen schauen? Alles Neue stelle ich dir dann ans Fenster.</p>,
      };
    if (t.source.startsWith('helper:abo:')) {
      const list = activeContracts(seriesList);
      const sum = list.reduce((a, x) => a + (x.contract?.amount ?? 0) * perMonth(x, now), 0);
      return {
        serveLabel: '✓ Prüfen',
        speech: (
          <p>
            Monats-Check! Du hast {list.length} {list.length === 1 ? 'Abo' : 'Abos'}
            {sum > 0 ? ` für ${sum.toFixed(2).replace('.', ',')} € im Monat` : ''}. Schauen wir drüber, ob du alle noch brauchst?
          </p>
        ),
      };
    }
    return undefined;
  };

  const skipTutorial = async () => {
    updateSettings({ tutorialDone: true, tutorialStep: 0 });
    await clearTutorialTasks();
    showToast('Tutorial übersprungen – du findest es in den ⚙️ Einstellungen');
  };

  function coachProps(): { customerId: string; text: ReactNode; actions: CoachAction[]; highlight?: string } | null {
    const next = (n: number, label = 'Weiter ›'): CoachAction => ({ label, primary: true, onClick: () => setStep(n) });
    const coin = theme.currency.emoji;
    switch (step) {
      case TUT.hallo:
        return {
          customerId: halloTask?.customerId ?? tutCustomer(0),
          text: (
            <>
              Hallo und willkommen {theme.shopIn}! Jeder Kunde am Fenster bringt eine <b>Aufgabe aus deinem echten Leben</b> –
              Rechnung, Brief, Termin. Tippst du einen Kunden an, erzählt er dir sein Anliegen. Ist es erledigt, tippst du in seiner Sprechblase auf <b>✓ Bedienen</b> und bekommst {coin}. Probier's mit mir!
            </>
          ),
          actions: [],
          highlight: '.btn-serve',
        };
      case TUT.weg: {
        const cust = wegTask?.customerId ?? tutCustomer(1);
        if (wegTask?.status === 'weg')
          return { customerId: cust, text: <>Bin kurz {theme.awayPlace} … gleich wieder da! ⏳</>, actions: [] };
        if (wegTask && wegTask.snoozeCount > 0)
          return {
            customerId: cust,
            text: (
              <>
                Da bin ich wieder! So funktioniert's: Weggeschickte Kunden kommen zur gewählten Zeit zurück. Aber Achtung: Wer früh
                bedient wird, gibt <b>mehr Trinkgeld</b> 😊 – wer zu lange wartet, wird grummelig 💢. Jetzt bedien mich mit <b>✓ Bedienen</b>.
              </>
            ),
            actions: [],
            highlight: '.btn-serve',
          };
        return {
          customerId: cust,
          text: (
            <>
              Keine Zeit für eine Aufgabe? Dann <b>schick mich weg</b> – ich komme später wieder. Tipp auf{' '}
              <b>{theme.away.icon} Wegschicken</b>.
            </>
          ),
          actions: [],
          highlight: '.btn-snooze',
        };
      }
      case TUT.muell:
        return {
          customerId: theme.regular.id,
          text: (
            <>
              Psst, ich bin <b>{theme.regular.name}</b> 🗑 Soll ich mich um deinen <b>Abfallkalender</b> kümmern? Dann stehe ich
              immer am Vorabend hier, bevor eine Tonne raus muss. Du gibst mir nur die Datei, ein PDF oder ein Foto.
            </>
          ),
          actions: [
            { label: 'Ja, gern!', primary: true, onClick: () => setSheet({ type: 'waste' }) },
            { label: 'Hab keinen', onClick: () => setStep(TUT.abo) },
          ],
        };
      case TUT.abo:
        return {
          customerId: tutCustomer(2),
          text: (
            <>
              Ich kenn mich mit Geld aus 💶 Zahlst du <b>regelmäßig</b> etwas – Handy, Streaming, Fitnessstudio? Gib mir die{' '}
              <b>Bestätigungs-Mail</b> oder Rechnung, dann merke ich mir Kundennummer und Kündigungsadresse und komme vor jeder
              Abbuchung vorbei.
            </>
          ),
          actions: [
            { label: 'Zahlung eintragen', primary: true, onClick: () => setSheet({ type: 'payment' }) },
            { label: 'Später', onClick: () => setStep(TUT.garantie) },
          ],
        };
      case TUT.aboKuendigen: {
        const sid = tutAbo ?? [...seriesList].reverse().find((x) => x.contract)?.id;
        return {
          customerId: sid ? (seriesList.find((x) => x.id === sid)?.customerId ?? tutCustomer(2)) : tutCustomer(2),
          text: (
            <>
              Eingetragen! Ich komme am Abend vor jeder Abbuchung. Tippst du mich an, hab ich einen Knopf dabei: <b>✂️ Abo kündigen</b>. Dann schreibe ich die Kündigung
              für dich – du schickst sie nur noch ab. Den Knopf haben <b>alle wiederkehrenden Kunden</b> (außer Müll und Miete) – fehlt
              die Adresse, trägst du sie einfach dort ein. Und für <b>Widerspruch, Ratenzahlung oder mehr Zeit</b> hat jeder Kunde unter Details eine
              <b>✉️ Brief-Vorlage</b>. Schau's dir an (es wird nichts verschickt):
            </>
          ),
          actions: [
            ...(sid
              ? [{ label: '✂️ Abo kündigen', primary: true, onClick: () => setSheet({ type: 'cancel', seriesId: sid, practice: true }) }]
              : []),
            { label: 'Weiter ›', onClick: () => setStep(TUT.garantie) },
          ],
        };
      }
      case TUT.garantie:
        return {
          customerId: tutCustomer(3),
          text: (
            <>
              Hast du etwas mit <b>Garantie</b> gekauft – Handy, Waschmaschine, Kopfhörer? Ich bin kein Stammkunde, ich komme nur{' '}
              <b>einmal</b>. Gib mir die <b>🧾 Quittung</b>, ich lese
              Kaufdatum und Garantie heraus und komme <b>eine Woche bevor sie abläuft</b> – auch wenn das erst in zwei Jahren
              ist. Später findest du das unter <b>＋</b> → „Quittung mit Garantie“.
            </>
          ),
          actions: [
            { label: '🧾 Quittung hochladen', primary: true, onClick: () => setSheet({ type: 'warranty' }) },
            { label: 'Später', onClick: () => setStep(TUT.foto) },
          ],
        };
      case TUT.foto:
        return {
          customerId: tutCustomer(3),
          text: (
            <>
              Briefe musst du nicht abtippen: Tipp auf <b>📷</b> und fotografier den Brief. Namen und Adresse schwärzt du vorher,
              ich lese Betrag und Frist heraus – alles bleibt auf deinem Handy. Mit <b>＋</b> trägst du selbst etwas ein – mit <b>🔁 Wiederkehrend</b> wird daraus gleich ein Stammkunde, als <b>✂️ Abo</b> markiert
              sogar mit Kündigen-Knopf.
            </>
          ),
          actions: [next(TUT.post, 'Verstanden ›')],
          highlight: '.round-btn.cam',
        };
      case TUT.post:
        return {
          customerId: tutCustomer(5),
          text: (
            <>
              Und Rechnungen per <b>E-Mail</b>? Wirf sie in den <b>📬 Briefkasten</b>: Mail-Text kopieren und einfügen (oder auf Android „Teilen“). Am{' '}
              <b>Post-Tag</b> bringe ich dir alle auf einmal als Kunden ans Fenster – Betrag und Frist lese ich selbst heraus. Mit <b>Gmail</b> kannst du dein
              Postfach sogar <b>verbinden</b>, dann schaut der 📬 Postbote jede Woche selbst nach.
            </>
          ),
          actions: [next(TUT.glas)],
          highlight: '[data-testid=mail-btn]',
        };
      case TUT.glas:
        return {
          customerId: tutCustomer(4),
          text: (
            <>
              Deine {theme.currency.name} landen im <b>Glas</b>. Tipp drauf, um <b>Deko</b> für deinen Laden zu
              kaufen. Jeder Laden hat seine eigene Deko und wird extra eingerichtet.
            </>
          ),
          actions: [next(TUT.einrichten)],
          highlight: '.jar-btn',
        };
      case TUT.einrichten:
        return {
          customerId: tutCustomer(4),
          text: (
            <>
              Mit <b>🛠</b> richtest du ein: Deko, Kalender, Glas und Knöpfe antippen und woanders hinstellen – an die Wand,
              auf die Fensterbank, auf den Tisch. Große Pflanzen kommen links und rechts aufs Fensterbrett, in die Mitte
              nur kleine – damit du deine Kunden immer siehst.
            </>
          ),
          actions: [next(TUT.kalender)],
          highlight: '[aria-label="Laden einrichten"]',
        };
      case TUT.kalender:
        return {
          customerId: tutCustomer(4),
          text: (
            <>
              Der <b>Kalender</b> zeigt alle Termine – auch die deiner Stammkunden. Von dort kannst du sie in den Handy-Kalender
              übernehmen.
            </>
          ),
          actions: [next(TUT.belege)],
          highlight: '.desk-cal',
        };
      case TUT.belege:
        return {
          customerId: tutCustomer(5),
          text: (
            <>
              Bezahlte Kunden sind nicht weg: Unter <b>💰 Kasse → 🧾 Belege & Ausgaben</b> findest du jede einmalige Zahlung und jede
              Quittung wieder – sortiert nach <b>Essen, Freizeit, Hobby, Job</b> … Mit der <b>📊 Übersicht</b> siehst du, wofür dein
              Geld im Monat oder Jahr draufging.
            </>
          ),
          actions: [next(TUT.belohnung)],
          highlight: '.tabbar .tab:nth-child(3)',
        };
      case TUT.belohnung:
        return {
          customerId: tutCustomer(6),
          text: (
            <>
              In der Kasse wartet noch mehr: <b>🏅 Auszeichnungen</b>! Alles, was du <b>zum ersten Mal</b> machst – erstes Foto, erste Garantie, erstes Abo
              gekündigt – gibt <b>Bonus-{theme.currency.name}</b>. Dazu jede Woche <b>📋 3 Wochen-Aufgaben</b>. Manche Auszeichnungen schalten sogar einen{' '}
              <b>Pokal</b> für deinen Laden frei!
            </>
          ),
          actions: [next(TUT.statistik)],
          highlight: '.tabbar .tab:nth-child(3)',
        };
      case TUT.statistik:
        return {
          customerId: tutCustomer(3),
          text: (
            <>
              Und der <b>Zettel mit den bunten Balken</b>? Da rechne ich alles für dich zusammen: <b>feste Kosten</b> deiner Abos im
              Monat, <b>Ausgaben</b> nach Kategorie, was noch <b>offen</b> ist – und eine Strichliste, was du schon geschafft hast. Nur
              wenn du draufguckst. Versprochen!
            </>
          ),
          actions: [next(TUT.helfer)],
          highlight: '.stats-note',
        };
      case TUT.helfer:
        return {
          customerId: tutCustomer(7),
          text: (
            <>
              Ich hab noch zwei Freunde, die dir helfen: Der <b>🌅 Wochen-Kunde</b> kommt einmal pro Woche und bringt die <b>3 wichtigsten Aufgaben</b> mit –
              schaffst du alle, gibt's extra {coin}. Und einmal im Monat kommt der <b>✂️ Abo-Check</b> und fragt, ob du alle Abos noch brauchst. An welchem Tag
              sie kommen, stellst du unter <b>⚙️</b> ein.
            </>
          ),
          actions: [next(TUT.zettel)],
          highlight: '[aria-label="Einstellungen"]',
        };
      case TUT.zettel:
        return {
          customerId: tutCustomer(4),
          text: (
            <>
              Auf dem <b>Zettel</b> steht, wer noch wartet. Tipp drauf und such dir aus, wen du als Nächstes bedienst.
            </>
          ),
          actions: [next(TUT.schild)],
          highlight: '.note-slip',
        };
      case TUT.schild:
        return {
          customerId: tutCustomer(4),
          text: (
            <>
              Und oben am <b>Schild</b> wechselst du den Laden: Dschungel-Café, Neon-Bar, Großstadt-Kiosk oder <b>Hofladen auf dem Bauernhof</b> – mit eigenen
              Kunden und eigener Deko.
            </>
          ),
          actions: [next(TUT.ende)],
          highlight: '.sign',
        };
      case TUT.ende: {
        // Startgeld gibt es nur beim ersten Durchgang (oder nach "Alles zurücksetzen")
        const paid = tasks?.some((t) => t.source === 'tutorial:bonus');
        return {
          customerId: tutCustomer(0),
          text: paid ? (
            <>
              Das war's – du kennst dich jetzt aus! 🎉 Das Startgeld hast du schon beim ersten Mal bekommen. Unter ⚙️ kannst du
              das Tutorial jederzeit wiederholen oder mit <b>Alles zurücksetzen</b> ganz von vorn beginnen.
            </>
          ) : (
            <>
              Das war's! 🎉 Hier sind <b>20 {coin} Startgeld</b> für deine erste Deko. Unter ⚙️ kannst du das Tutorial jederzeit
              wiederholen oder mit <b>Alles zurücksetzen</b> ganz von vorn beginnen. Viel Spaß {theme.shopIn}!
            </>
          ),
          actions: [
            {
              label: "Los geht's!",
              primary: true,
              onClick: async () => {
                setStep(TUT_STEPS);
                if (paid) return;
                await addBonus('Startgeld vom Tutorial', 20);
                showToast(`🎉 +20 ${coin} Startgeld im Glas!`);
              },
            },
          ],
          highlight: paid ? '[aria-label="Einstellungen"]' : '.jar-btn',
        };
      }
    }
    return null;
  }
  const coach = tutOn && tab === 'cafe' && !sheet && !editing && !photoJob && tasks !== undefined ? coachProps() : null;

  const sheetTask = sheet && 'id' in sheet ? byId(sheet.id) : undefined;
  const sheetSeries = sheet?.type === 'series' ? seriesList.find((x) => x.id === sheet.id) : undefined;

  return (
    <div className={`app scene-${theme.scene}${settings.motion ? '' : ' no-motion'}${tab === 'cafe' ? ' on-cafe' : ''}`} style={theme.colors as CSSProperties}>
      {/* Bilderbuch-Strich: Tuschekontur mit leichtem Zittern fuer alle Tiere */}
      <SceneFilters />
      <div className="deco" aria-hidden="true">
        {theme.decorations.map((d, i) => (
          <span key={i} className={`deco-${i}`}>
            {d}
          </span>
        ))}
      </div>

      <header className="topbar">
        <button className="sign" onClick={() => setSheet({ type: 'theme' })} aria-label={`${theme.shopName} – anderen Laden wählen`}>
          <span className="sign-name">
            {theme.signIcon} {theme.shopName}
          </span>
          <span className="sign-more" aria-hidden="true">▾</span>
        </button>
        <div className="topbar-right">
          {tab === 'cafe' && (
            <button
              className={`gear${editing ? ' on' : ''}`}
              onClick={() => setEditing((e) => !e)}
              aria-label="Laden einrichten"
            >
              🛠
            </button>
          )}
          <button className="gear" onClick={() => setSheet({ type: 'settings' })} aria-label="Einstellungen">
            ⚙️
          </button>
        </div>
      </header>

      <main className="main">
        {tasks === undefined ? (
          <p className="muted center">Lade…</p>
        ) : tab === 'cafe' ? (
          <CafeScreen
            queue={queue}
            now={now}
            effect={effect}
            onServe={(t) =>
              t.source.startsWith('helper:abo:')
                ? setSheet({ type: 'helper', id: t.id })
                : t.source.startsWith('helper:post:')
                  ? void checkMailbox(t)
                  : serve(t)
            }
            special={specialOf}
            onMail={() => setSheet({ type: 'mail' })}
            mailCount={mailbox.length}
            onSnooze={(t) =>
              t.source.startsWith('tutorial:') ? snooze(t, Date.now() + 60_000) : setSheet({ type: 'snooze', id: t.id })
            }
            onOpen={(t) => (t.source.startsWith('helper:post:') ? setSheet({ type: 'mail' }) : setSheet({ type: isHelper(t) ? 'helper' : 'detail', id: t.id }))}
            cancelable={cancelable}
            onCancelAbo={(sid) => setSheet({ type: 'cancel', seriesId: sid })}
            onNew={() => {
              setNewCustomer(emptyNew());
              setSheet({ type: 'new' });
            }}
            onCamera={(file) => setPhotoJob({ file, target: { kind: 'new' } })}
            photoCounts={photoCounts}
            onCalendar={() => setSheet({ type: 'calendar' })}
            soon={soon}
            coins={coins}
            deco={shopDeco}
            onShop={() => setSheet({ type: 'shop' })}
            onWaiting={() => setSheet({ type: 'waiting' })}
            onStats={() => {
              setSheet({ type: 'stats' });
              updateSettings({ reviewSeen: weekKey(now) });
            }}
            statsBadge={new Date(now).getDay() === 0 && settings.reviewSeen !== weekKey(now)}
            focus={focus}
            autoSelect={tutOn && (step === TUT.hallo || step === TUT.weg)}
            buttonSide={settings.buttonSide}
            places={places}
            arrangement={arrangement}
            editing={editing}
            onMove={moveThing}
            onMoveButtons={(side) => updateSettings({ buttonSide: side })}
            onRemoveDeco={async (id) => {
              const d = deco.find((x) => x.id === id);
              await removeDeco(id);
              if (d) showToast(`🧺 Weggeräumt – ${d.price} 🪙 zurück ins Glas`);
            }}
            onEditDone={() => setEditing(false)}
          />
        ) : tab === 'dschungel' ? (
          <JungleScreen
            away={away}
            series={seriesList}
            onOpenSeries={(x) => setSheet({ type: 'series', id: x.id })}
            onAddSeries={() => setSheet({ type: 'addSeries' })}
            now={now}
            onOpen={(t) => setSheet({ type: 'detail', id: t.id })}
            onRecall={async (t) => {
              await recallTask(t.id);
              showToast('↩ Kunde stellt sich wieder an');
            }}
          />
        ) : (
          <KasseScreen
            done={done}
            now={now}
            receipts={receipts}
            photoCounts={photoCounts}
            onOpenReceipt={(r) => setSheet({ type: 'receipt', key: r.key })}
            onStats={() => setSheet({ type: 'stats' })}
            rewards={
              <>
                <QuestList ctx={rewardCtx} />
                <BadgeShelf owned={badgeIds} />
              </>
            }
            onReopen={async (t) => {
              await reopenTask(t.id);
              showToast('↩ Wieder in der Schlange');
            }}
          />
        )}
      </main>

      <nav className="tabbar">
        <TabButton active={tab === 'cafe'} onClick={() => setTab('cafe')} icon={theme.shopTab.icon} label={theme.shopTab.label} badge={queue.length} />
        <TabButton
          active={tab === 'dschungel'}
          onClick={() => setTab('dschungel')}
          icon={theme.away.tabIcon}
          label={theme.away.tab}
          badge={away.length}
        />
        <TabButton active={tab === 'kasse'} onClick={() => setTab('kasse')} icon="💰" label="Kasse" />
      </nav>

      {coach && <Coach step={step} {...coach} onSkip={skipTutorial} />}

      {toast && <div className="toast">{toast}</div>}
      {party.length > 0 && !coach && !sheet && !photoJob && !editing && <RewardPop list={party} onClose={() => setParty([])} />}

      {sheet?.type === 'new' && (
        <Sheet title="Neuer Kunde" onClose={() => setSheet(null)}>
          <TaskForm
            key={newCustomer.formKey}
            auto={autoFill?.draft}
            top={newPhotoTop}
            onSubmit={submitNew}
            onSubmitSeries={(n) => void createSeries(n)}
          />
        </Sheet>
      )}
      {sheet?.type === 'edit' && sheetTask && (
        <Sheet title="Bearbeiten" onClose={() => setSheet({ type: 'detail', id: sheetTask.id })}>
          <TaskForm initial={sheetTask} isEdit onSubmit={(d) => submitEdit(sheetTask.id, d)} />
        </Sheet>
      )}
      {sheet?.type === 'detail' && sheetTask && (
        <Sheet title="Kunde" onClose={() => setSheet(null)}>
          <CustomerSheet
            task={sheetTask}
            now={now}
            isFront={queue[0]?.id === sheetTask.id}
            onServe={() => serve(sheetTask)}
            onSnooze={() => setSheet({ type: 'snooze', id: sheetTask.id })}
            onPin={async () => {
              await pinTask(sheetTask.id);
              setSheet(null);
              setTab('cafe');
            }}
            onRecall={async () => {
              await recallTask(sheetTask.id);
              setSheet(null);
              showToast('↩ Kunde stellt sich wieder an');
            }}
            onEdit={() => setSheet({ type: 'edit', id: sheetTask.id })}
            onCancelAbo={cancelable(sheetTask) ? () => setSheet({ type: 'cancel', seriesId: cancelable(sheetTask)! }) : undefined}
            onLetter={isHelper(sheetTask) ? undefined : () => setSheet({ type: 'letter', id: sheetTask.id })}
            onAddPhoto={(file) => setPhotoJob({ file, target: { kind: 'task', taskId: sheetTask.id } })}
            onDelete={async () => {
              await deleteTask(sheetTask.id);
              setSheet(null);
              showToast('🗑 Gelöscht');
            }}
          />
        </Sheet>
      )}
      {sheet?.type === 'shop' && (
        <Sheet title="Deko für den Laden" onClose={() => setSheet(null)}>
          <DecoShop
            balance={coins}
            badges={badgeIds}
            placed={shopDeco}
            freeFor={(zones) => freePlace(zones, arrangement, places)}
            onDone={(msg) => {
              setSheet(null);
              showToast(msg);
            }}
            onArrange={() => {
              setSheet(null);
              setTab('cafe');
              setEditing(true);
            }}
          />
        </Sheet>
      )}
      {sheet?.type === 'theme' && (
        <Sheet title="Laden wählen" onClose={() => setSheet(null)}>
          <ThemeSheet
            current={theme.id}
            now={now}
            onPick={(id) => {
              updateSettings({ theme: id });
              setSheet(null);
              const t = setTheme(id);
              showToast(`${t.signIcon} Willkommen ${t.shopIn}!`);
            }}
          />
        </Sheet>
      )}
      {sheet?.type === 'waiting' && (
        <Sheet title={`Wer wartet? (${queue.length})`} onClose={() => setSheet(null)}>
          <WaitingSheet
            queue={queue}
            now={now}
            onOpen={(t) => setSheet({ type: 'detail', id: t.id })}
            onPick={async (t) => {
              if (queue[0]?.id !== t.id) await pinTask(t.id);
              setSheet(null);
              setFocus({ id: t.id, key: Date.now() });
            }}
          />
        </Sheet>
      )}
      {sheet?.type === 'calendar' && (
        <Sheet title="Kalender" onClose={() => setSheet(null)}>
          <CalendarSheet
            tasks={tasks ?? []}
            series={seriesList}
            now={now}
            onOpenTask={(id) => setSheet({ type: 'detail', id })}
            onOpenSeries={(id) => setSheet({ type: 'series', id })}
          />
        </Sheet>
      )}
      {sheet?.type === 'settings' && (
        <Sheet title="Einstellungen" onClose={() => setSheet(null)}>
          <SettingsSheet
            settings={settings}
            onChange={updateSettings}
            onTutorial={async () => {
              await clearPracticeTasks();
              creating.current = undefined;
              updateSettings({ tutorialDone: false, tutorialStep: 0 });
              setSheet(null);
              setTab('cafe');
            }}
            onResetAll={async () => {
              await resetAll();
              localStorage.removeItem('rlq-settings');
              window.location.reload();
            }}
          />
        </Sheet>
      )}
      {sheetSeries && (
        <Sheet title={sheetSeries.warranty ? 'Garantie' : 'Stammkunde'} onClose={() => setSheet(null)}>
          <SeriesSheet
            series={sheetSeries}
            now={now}
            onCancelAbo={
              canCancel(sheetSeries)
                ? () => setSheet({ type: 'cancel', seriesId: sheetSeries.id })
                : undefined
            }
            onDelete={async () => {
              await deleteSeries(sheetSeries.id);
              setSheet(null);
              showToast('🗑 Stammkunde entfernt');
            }}
          />
        </Sheet>
      )}
      {sheet?.type === 'addSeries' && (
        <Sheet title="Stammkunde hinzufügen" onClose={() => setSheet(null)}>
          <AddSeriesSheet
            now={now}
            onCreate={(n) => void createSeries(n)}
            onPickPlan={() => setSheet({ type: 'waste' })}
            onPayment={() => setSheet({ type: 'payment' })}
          />
        </Sheet>
      )}
      {sheet?.type === 'waste' && (
        <Sheet title="Abfallkalender" onClose={() => setSheet(null)}>
          <WasteSetup
            now={now}
            onSave={(name, occ) => void saveWaste(name, occ)}
            onPlan={async () => {
              const s = await saveWaste(muell2027.name, muell2027.occurrences);
              if (!tutOn) setSheet({ type: 'series', id: s.id });
            }}
            onManual={() => setSheet({ type: 'addSeries' })}
          />
        </Sheet>
      )}
      {sheet?.type === 'warranty' && (
        <Sheet title="🧾 Garantie merken" onClose={() => setSheet(null)}>
          <WarrantySetup
            now={now}
            customerId={tutOn && step === TUT.garantie ? tutCustomer(3) : undefined}
            onSave={(w, r, c) => void saveWarranty(w, r, c)}
          />
        </Sheet>
      )}
      {sheet?.type === 'payment' && (
        <Sheet title="Regelmäßige Zahlung" onClose={() => setSheet(null)}>
          <PaymentSetup now={now} customerId={tutOn && step === TUT.abo ? tutCustomer(2) : undefined} onSave={(p) => void savePayment(p)} />
        </Sheet>
      )}
      {sheet?.type === 'mail' && (
        <Sheet title="📬 Briefkasten" onClose={() => setSheet(null)}>
          <MailSheet
            mailbox={mailbox}
            mailDay={settings.mailDay}
            now={now}
            onAdd={async (drafts) => {
              await addMailTasks(drafts, nextMailDay(Date.now(), settings.mailDay));
              showToast(drafts.length === 1 ? '📬 Eingeworfen!' : `📬 ${drafts.length} E-Mails eingeworfen!`);
            }}
            onNow={async () => {
              await emptyMailbox(mailbox.map((t) => t.id));
              setSheet(null);
            }}
            onDelete={(id) => void deleteTask(id)}
            onDay={() => setSheet({ type: 'settings' })}
            gmail={{
              ready: !!gmailClientId(settings.gmail?.clientId),
              fromBuild: !!gmailClientId(undefined),
              clientId: settings.gmail?.clientId ?? '',
              connected: !!settings.gmail?.connected,
              lastCheck: settings.gmail?.lastCheck,
              busy: mailBusy,
            }}
            onClientId={(clientId) => updateSettings({ gmail: { ...settings.gmail, clientId: clientId.trim() || undefined } })}
            onCheck={() => void checkMailbox()}
            onDisconnect={() => {
              gmailDisconnect();
              updateSettings({ gmail: { clientId: settings.gmail?.clientId } });
              showToast('🔌 Postfach getrennt');
            }}
          />
        </Sheet>
      )}
      {sheet?.type === 'letter' && sheetTask && (
        <Sheet title="✉️ Brief-Vorlage" onClose={() => setSheet({ type: 'detail', id: sheetTask.id })}>
          <LetterSheet task={sheetTask} name={settings.name} onName={(name) => updateSettings({ name })} onUsed={() => awardBadge('vorlage')} />
        </Sheet>
      )}
      {sheet?.type === 'helper' && sheetTask && (
        <Sheet title={sheetTask.source.startsWith('helper:plan:') ? '🌅 Dein Wochenplan' : '✂️ Abo-Check'} onClose={() => setSheet(null)}>
          {sheetTask.source.startsWith('helper:plan:') ? (
            <PlanView
              helper={sheetTask}
              tasks={tasks ?? []}
              now={now}
              onPin={async (ids) => {
                await serve(sheetTask);
                await pinTasks(ids);
              }}
              onDone={() => serve(sheetTask)}
            />
          ) : (
            <AboCheckView
              series={seriesList}
              now={now}
              onCancel={(sid) => setSheet({ type: 'cancel', seriesId: sid })}
              onDone={() => serve(sheetTask)}
            />
          )}
        </Sheet>
      )}
      {sheet?.type === 'stats' && (
        <Sheet title="📝 Zahlen-Zettel" onClose={() => setSheet(null)}>
          <StatsSheet
            stats={statsOf(tasks ?? [], seriesList, now)}
            sunday={new Date(now).getDay() === 0}
            onOpenSeries={(id) => setSheet({ type: 'series', id })}
            onKasse={() => {
              setSheet(null);
              setTab('kasse');
            }}
          />
        </Sheet>
      )}
      {sheet?.type === 'receipt' && receipts.find((r) => r.key === sheet.key) && (() => {
        const r = receipts.find((x) => x.key === sheet.key)!;
        const ser = r.seriesId ? seriesList.find((x) => x.id === r.seriesId) : undefined;
        return (
          <Sheet title="🧾 Beleg" onClose={() => setSheet(null)}>
            <ReceiptSheet
              receipt={r}
              now={now}
              onCategory={(c) =>
                void (r.taskId ? setTaskCategory(r.taskId, c) : ser?.warranty && updateSeries(ser.id, { warranty: { ...ser.warranty, category: c } }))
              }
              onAddPhoto={(file) => setPhotoJob({ file, target: { kind: 'task', taskId: r.taskId ?? receiptKey(r.seriesId!) } })}
              onReopen={
                r.taskId && !r.open
                  ? async () => {
                      await reopenTask(r.taskId!);
                      setSheet(null);
                      showToast('↩ Wieder in der Schlange');
                    }
                  : undefined
              }
              onOpenTask={r.taskId && r.open ? () => setSheet({ type: 'detail', id: r.taskId! }) : undefined}
              onOpenWarranty={ser ? () => setSheet({ type: 'series', id: ser.id }) : undefined}
            />
          </Sheet>
        );
      })()}
      {sheet?.type === 'cancel' && seriesList.find((x) => x.id === sheet.seriesId) && (
        <Sheet title="✂️ Abo kündigen" onClose={() => setSheet(null)}>
          <CancelSheet
            series={seriesList.find((x) => x.id === sheet.seriesId)!}
            name={settings.name}
            onName={(name) => updateSettings({ name })}
            practice={sheet.practice}
            onContract={(c) => void updateSeries(sheet.seriesId, { contract: c })}
            onCancelled={async (remove) => {
              const sid = sheet.seriesId;
              setSheet(null);
              if (sheet.practice) {
                if (tutOn && step === TUT.aboKuendigen) setStep(TUT.garantie);
                return;
              }
              const x = seriesList.find((y) => y.id === sid);
              if (remove) await deleteSeries(sid);
              else if (x) await updateSeries(sid, { contract: { ...(x.contract ?? { provider: x.title ?? x.name }), cancelledAt: Date.now() } });
              showToast(`✂️ Gekündigt! ${x ? customerOf(x.customerId).name : 'Der Kunde'} verabschiedet sich.`);
            }}
          />
        </Sheet>
      )}
      {photoJob && (
        <RedactEditor
          file={photoJob.file}
          wantText={photoJob.target.kind !== 'task'}
          onDone={onPhotoDone}
          onCancel={() => setPhotoJob(null)}
        />
      )}
      {sheet?.type === 'snooze' && sheetTask && (
        <Sheet title="Wegschicken – bis wann?" onClose={() => setSheet(null)}>
          <SnoozeSheet task={sheetTask} now={Date.now()} onPick={(until) => snooze(sheetTask, until)} />
        </Sheet>
      )}
    </div>
  );
}

function TabButton(props: { active: boolean; onClick: () => void; icon: string; label: string; badge?: number }) {
  return (
    <button className={`tab ${props.active ? 'active' : ''}`} onClick={props.onClick}>
      <span className="tab-icon">
        {props.icon}
        {props.badge ? <span className="badge">{props.badge}</span> : null}
      </span>
      <span className="tab-label">{props.label}</span>
    </button>
  );
}
