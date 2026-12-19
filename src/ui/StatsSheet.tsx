import type { Stats } from '../domain/stats';
import { catOf, euro } from '../domain/spend';

interface Props {
  stats: Stats;
  onOpenSeries: (id: string) => void;
  onKasse: () => void;
  /** Sonntag: Wochenrueckblick oben */
  sunday?: boolean;
}

/** Strichliste wie auf einem echten Zettel: je 5 ein Bündel */
function Tally({ n }: { n: number }) {
  if (n === 0) return <span className="tally muted">noch nichts</span>;
  const shown = Math.min(n, 30);
  const groups = Array.from({ length: Math.ceil(shown / 5) }, (_, i) => Math.min(5, shown - i * 5));
  return (
    <span className="tally" aria-label={`${n} erledigt`}>
      {groups.map((g, i) => (
        <span key={i} className={`tally-group${g === 5 ? ' full' : ''}`}>
          {'|'.repeat(Math.min(g, 4))}
        </span>
      ))}
      {n > shown && <span> +{n - shown}</span>}
    </span>
  );
}

function comment(s: Stats): string {
  const active = s.fix.filter((f) => !f.cancelled);
  if (s.openBills > 0) return `${s.openBills === 1 ? 'Eine Rechnung wartet' : `${s.openBills} Rechnungen warten`} noch. Eine nach der anderen – du schaffst das!`;
  if (active.length >= 3) return `Dein teuerstes Abo ist „${active[0].name}“. Brauchst du das noch? Tipp drauf, dann kannst du es kündigen.`;
  if (s.saved > 0) return `Stark! Durch Kündigungen sparst du ${euro(s.saved)} im Monat.`;
  if (s.doneWeek >= 5) return 'Was für eine Woche! Du bist ein echter Papierkram-Profi.';
  return 'Alles im Griff. Ich rechne für dich mit, sobald neue Kunden kommen.';
}

/** Statistik auf einem Notizzettel: wird nur angezeigt, wenn man den Zettel antippt */
export function StatsSheet({ stats: s, onOpenSeries, onKasse, sunday }: Props) {
  const fixMax = Math.max(1, ...s.fix.map((f) => f.monthly));
  const spendMax = Math.max(1, ...s.spend.map((c) => c.sum));
  return (
    <div className="stats-paper" data-testid="stats-paper">
      <section className={`paper-week${sunday ? ' is-sunday' : ''}`} data-testid="stats-week">
        <h4>{sunday ? '🗓 Wochenrückblick' : '🗓 Deine Woche bis jetzt'}</h4>
        <ul className="paper-week-list">
          <li>✅ <b>{s.doneWeek}</b> {s.doneWeek === 1 ? 'Kunde' : 'Kunden'} bedient</li>
          <li>🪙 <b>+{s.week.coins}</b> verdient</li>
          {s.week.paid > 0 && <li>💶 <b>{euro(s.week.paid)}</b> bezahlt</li>}
          <li>🚪 <b>{s.week.added}</b> neu dazugekommen</li>
          {s.openBills > 0 && <li>⏳ <b>{s.openBills}</b> {s.openBills === 1 ? 'Rechnung' : 'Rechnungen'} noch offen</li>}
          {s.saved > 0 && <li>🐷 <b>{euro(s.saved)}</b> / Monat gespart</li>}
        </ul>
        {sunday && (
          <p className="paper-comment">
            {s.doneWeek >= 5 ? '✏️ Starke Woche! Gönn dir was Schönes.' : s.doneWeek > 0 ? '✏️ Gut gemacht – jeder erledigte Kunde zählt!' : '✏️ Diese Woche war ruhig. Nächste Woche packen wir es gemeinsam an!'}
          </p>
        )}
      </section>
      <section>
        <h4>📌 Feste Kosten im Monat</h4>
        {s.fix.length === 0 ? (
          <p className="paper-muted">Noch keine Abos mit Betrag. Trag bei einem Stammkunden „Abo oder Vertrag“ und einen Betrag ein.</p>
        ) : (
          <>
            <p className="paper-big" data-testid="stats-fix">{euro(s.fixMonth)}</p>
            <p className="paper-muted">≈ {euro(s.fixMonth * 12)} im Jahr</p>
            <ul className="paper-bars">
              {s.fix.map((f) => (
                <li key={f.seriesId} className={f.cancelled ? 'is-cancelled' : ''}>
                  <button onClick={() => onOpenSeries(f.seriesId)}>
                    <span className="pb-label">{f.name}</span>
                    <span className="pb-bar"><span style={{ width: `${(f.monthly / fixMax) * 100}%` }} /></span>
                    <span className="pb-sum">{euro(f.monthly)}</span>
                  </button>
                </li>
              ))}
            </ul>
            {s.saved > 0 && (
              <p className="paper-saved" data-testid="stats-saved">🐷 gespart durch Kündigung: {euro(s.saved)} / Monat</p>
            )}
          </>
        )}
      </section>

      <section>
        <h4>🛒 Ausgaben diesen Monat</h4>
        {s.spend.length === 0 ? (
          <p className="paper-muted">Noch nichts bezahlt.</p>
        ) : (
          <>
            <ul className="paper-bars">
              {s.spend.map((c) => {
                const cat = catOf(c.cat);
                return (
                  <li key={c.cat}>
                    <span className="pb-row">
                      <span className="pb-label">{cat.emoji} {cat.label}</span>
                      <span className="pb-bar"><span style={{ width: `${(c.sum / spendMax) * 100}%`, background: cat.color }} /></span>
                      <span className="pb-sum">{euro(c.sum)}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="paper-sum">= {euro(s.spendMonth)}</p>
          </>
        )}
      </section>

      <section className="paper-two">
        <div>
          <h4>💶 Noch offen</h4>
          <p className="paper-mid" data-testid="stats-open">{s.openBills === 0 ? 'nichts 🎉' : euro(s.openSum)}</p>
          {s.openBills > 0 && <p className="paper-muted">{s.openBills} {s.openBills === 1 ? 'Rechnung' : 'Rechnungen'}</p>}
        </div>
        <div>
          <h4>✅ Diese Woche</h4>
          <Tally n={s.doneWeek} />
          <p className="paper-muted">insgesamt {s.doneTotal} erledigt</p>
        </div>
      </section>

      <p className="paper-comment">✏️ {comment(s)}</p>
      <button className="btn btn-small paper-more" onClick={onKasse}>🧾 Alle Belege in der Kasse ›</button>
    </div>
  );
}
