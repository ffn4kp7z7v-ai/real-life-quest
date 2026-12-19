import { useState, type ReactNode } from 'react';
import { isBonus } from '../domain/rewards';
import { dayKey, streak } from '../domain/logic';
import { CATS, catOf, euro, sumByCat, type Period, type Receipt, type SpendCat } from '../domain/spend';
import { formatMoment } from '../domain/format';
import type { Task } from '../domain/types';
import { customerOf, theme } from '../theme';

interface Props {
  done: Task[];
  now: number;
  onReopen: (t: Task) => void;
  receipts: Receipt[];
  /** Anzahl Fotos je Kunde / Garantie (fuer das Quittungs-Symbol) */
  photoCounts: Map<string, number>;
  onOpenReceipt: (r: Receipt) => void;
  onStats: () => void;
  /** Wochen-Aufgaben und Auszeichnungen */
  rewards?: ReactNode;
}

export function KasseScreen({ done, now, onReopen, receipts, photoCounts, onOpenReceipt, onStats, rewards }: Props) {
  const coins = done.reduce((s, t) => s + (t.coinsEarned ?? 0), 0);
  const today = dayKey(now);
  const served = done.filter((t) => !isBonus(t));
  const todayDone = served.filter((t) => t.completedAt && dayKey(t.completedAt) === today);
  const todayCoins = todayDone.reduce((s, t) => s + (t.coinsEarned ?? 0), 0);
  const days = streak(
    served.map((t) => t.completedAt ?? 0),
    now,
  );
  const recent = [...done].sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0)).slice(0, 30);

  return (
    <div className="page">
      <h2 className="page-title">💰 Kasse</h2>
      <div className="stats">
        <div className="stat card">
          <div className="stat-value">
            {coins} {theme.currency.emoji}
          </div>
          <div className="muted small">{theme.currency.name} gesamt</div>
        </div>
        <div className="stat card">
          <div className="stat-value">{todayDone.length}</div>
          <div className="muted small">heute bedient (+{todayCoins})</div>
        </div>
        <div className="stat card">
          <div className="stat-value">🔥 {days}</div>
          <div className="muted small">{days === 1 ? 'Tag' : 'Tage'} in Folge</div>
        </div>
      </div>

      <button className="btn btn-small kasse-stats" onClick={onStats} data-testid="kasse-stats">
        📝 Zahlen-Zettel: alles zusammengerechnet
      </button>
      {rewards}
      <Receipts list={receipts} now={now} photoCounts={photoCounts} onOpen={onOpenReceipt} />

      <h3 className="section-title">Zuletzt bedient</h3>
      {recent.length === 0 ? (
        <p className="muted">Noch keine Kunden bedient. Auf geht's!</p>
      ) : (
        <ul className="list">
          {recent.map((t) => (
            <li key={t.id} className="card list-item">
              <span className="list-main static">
                <span className="list-emoji">{customerOf(t.customerId).emoji}</span>
                <span className="list-text">
                  <strong>{t.title}</strong>
                  <span className="muted small">
                    {formatMoment(t.completedAt ?? now, now)} · +{t.coinsEarned ?? 0} {theme.currency.emoji}
                  </span>
                </span>
              </span>
              <button className="btn btn-small btn-ghost" onClick={() => onReopen(t)} title="Zurück in die Schlange">
                ↩
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const PERIODS: [Period, string][] = [
  ['monat', 'Dieser Monat'],
  ['jahr', 'Dieses Jahr'],
  ['alles', 'Alles'],
];

/** Belege & Ausgaben: alle einmaligen Zahlungen und Kaeufe mit Garantie, nach Kategorien */
function Receipts({ list, now, photoCounts, onOpen }: { list: Receipt[]; now: number; photoCounts: Map<string, number>; onOpen: (r: Receipt) => void }) {
  const [filter, setFilter] = useState<SpendCat | 'alle'>('alle');
  const [all, setAll] = useState(false);
  const [stats, setStats] = useState(false);
  const [period, setPeriod] = useState<Period>('monat');
  const shown = list.filter((r) => filter === 'alle' || (r.cat ?? 'sonstiges') === filter);
  const sums = sumByCat(list, period, now);
  const total = sums.reduce((s, x) => s + x.sum, 0);
  const max = Math.max(1, ...sums.map((x) => x.sum));
  const used = new Set(list.map((r) => r.cat ?? 'sonstiges'));

  return (
    <section className="receipts" data-testid="receipts">
      <h3 className="section-title">🧾 Belege & Ausgaben</h3>
      <p className="muted small light">
        Alle einmaligen Zahlungen und Käufe mit Garantie – hier findest du jede Quittung wieder.
      </p>
      {list.length === 0 ? (
        <p className="muted">Noch nichts. Kunden mit Betrag (z. B. Rechnungen) und Garantie-Quittungen landen hier.</p>
      ) : (
        <>
          <button className="btn btn-small stats-toggle" onClick={() => setStats(!stats)} data-testid="stats-toggle">
            {stats ? '▲ Übersicht zuklappen' : '📊 Ausgaben-Übersicht'}
          </button>
          {stats && (
            <div className="card spend-stats" data-testid="spend-stats">
              <div className="chips">
                {PERIODS.map(([p, l]) => (
                  <button key={p} className={`chip ${period === p ? 'on' : ''}`} onClick={() => setPeriod(p)}>
                    {l}
                  </button>
                ))}
              </div>
              {sums.length === 0 ? (
                <p className="muted small">In diesem Zeitraum noch nichts bezahlt.</p>
              ) : (
                <ul className="spend-bars">
                  {sums.map((x) => {
                    const c = catOf(x.cat);
                    return (
                      <li key={x.cat}>
                        <span className="spend-label">
                          {c.emoji} {c.label} <span className="muted small">({x.count})</span>
                        </span>
                        <span className="spend-bar">
                          <span style={{ width: `${(x.sum / max) * 100}%`, background: c.color }} />
                        </span>
                        <strong className="spend-sum">{euro(x.sum)}</strong>
                      </li>
                    );
                  })}
                  <li className="spend-total">
                    <span className="spend-label">Gesamt</span>
                    <span />
                    <strong className="spend-sum" data-testid="spend-total">{euro(total)}</strong>
                  </li>
                </ul>
              )}
            </div>
          )}
          <div className="chips receipt-filter">
            <button className={`chip ${filter === 'alle' ? 'on' : ''}`} onClick={() => setFilter('alle')}>
              Alle
            </button>
            {CATS.filter((c) => used.has(c.id)).map((c) => (
              <button key={c.id} className={`chip ${filter === c.id ? 'on' : ''}`} onClick={() => setFilter(c.id)}>
                {c.emoji} {c.label}
              </button>
            ))}
          </div>
          <ul className="list">
            {(all ? shown : shown.slice(0, 8)).map((r) => {
              const c = catOf(r.cat);
              const photos = photoCounts.get(r.taskId ?? `garantie:${r.seriesId}`) ?? 0;
              return (
                <li key={r.key} className="card list-item">
                  <button className="list-main" onClick={() => onOpen(r)} data-testid="receipt-row">
                    <span className="list-emoji" title={c.label}>
                      {r.cat ? c.emoji : '🧾'}
                    </span>
                    <span className="list-text">
                      <strong>{r.title}</strong>
                      <span className="muted small">
                        {new Date(r.date).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                        {r.open && ' · noch offen'}
                        {r.warrantyUntil && ` · Garantie bis ${r.warrantyUntil.split('-').reverse().join('.')}`}
                        {photos > 0 && ' · 🧾 Quittung'}
                      </span>
                    </span>
                    {r.amount !== undefined && <span className="receipt-amount">{euro(r.amount)}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          {shown.length > 8 && (
            <button className="btn btn-small btn-ghost" onClick={() => setAll(!all)}>
              {all ? '▲ Weniger zeigen' : `▼ Alle ${shown.length} zeigen`}
            </button>
          )}
        </>
      )}
    </section>
  );
}
