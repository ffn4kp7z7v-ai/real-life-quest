import { BADGES, questStates, weekStart, type Ctx, type Earned } from '../domain/rewards';
import { DAY } from '../domain/logic';
import { theme } from '../theme';

/** Feier-Fenster, wenn man eine Auszeichnung oder Wochen-Aufgabe geschafft hat */
export function RewardPop({ list, onClose }: { list: Earned[]; onClose: () => void }) {
  const total = list.reduce((s, e) => s + e.coins, 0);
  const badge = list.find((e) => e.badge)?.badge;
  const unlock = list.find((e) => e.badge?.unlocks)?.badge?.unlocks;
  return (
    <div className="reward-backdrop" onClick={onClose}>
      <div className="reward-pop" role="dialog" aria-label="Belohnung" onClick={(e) => e.stopPropagation()} data-testid="reward-pop">
        <div className="reward-rays" aria-hidden="true" />
        <div className="reward-medal">{badge?.emoji ?? list[0].emoji}</div>
        <h3>{list.length === 1 ? (badge ? 'Neue Auszeichnung!' : 'Wochen-Aufgabe geschafft!') : `${list.length} Belohnungen!`}</h3>
        <ul className="reward-list">
          {list.map((e) => (
            <li key={e.source}>
              <span>{e.emoji}</span> <strong>{e.title.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, '')}</strong>
              <span className="reward-coins">+{e.coins} {theme.currency.emoji}</span>
            </li>
          ))}
        </ul>
        {list.length > 1 && (
          <p className="reward-total">
            Zusammen <b>+{total} {theme.currency.emoji}</b> ins Glas
          </p>
        )}
        {unlock && <p className="reward-unlock">🎁 Neu im Deko-Shop: ein Geschenk für deinen Laden!</p>}
        <button className="btn btn-primary btn-block" onClick={onClose}>
          Juhu! 🎉
        </button>
      </div>
    </div>
  );
}

/** Wochen-Aufgaben mit Fortschritt (in der Kasse) */
export function QuestList({ ctx }: { ctx: Ctx }) {
  const states = questStates(ctx);
  const left = Math.max(1, Math.ceil((weekStart(ctx.now) + 7 * DAY - ctx.now) / DAY));
  return (
    <section className="quests card" data-testid="quests">
      <h3 className="section-title">📋 Wochen-Aufgaben</h3>
      <p className="muted small">Jede Woche neu · noch {left} {left === 1 ? 'Tag' : 'Tage'} · alle 3 geschafft = 🏆</p>
      <ul className="quest-list">
        {states.map((s) => (
          <li key={s.quest.id} className={s.done ? 'is-done' : ''}>
            <span className="quest-emoji">{s.done ? '✅' : s.quest.emoji}</span>
            <span className="quest-text">
              {s.quest.text}
              <span className="quest-bar">
                <span style={{ width: `${(s.progress / s.quest.goal) * 100}%` }} />
              </span>
            </span>
            <span className="quest-count">
              {s.progress}/{s.quest.goal}
              <small>+{s.quest.coins}</small>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Regal mit allen Abzeichen – gesperrte zeigen, was man tun muss */
export function BadgeShelf({ owned }: { owned: Set<string> }) {
  const n = BADGES.filter((b) => owned.has(b.id)).length;
  return (
    <section className="awards" data-testid="badges">
      <h3 className="section-title">
        🏅 Auszeichnungen <span className="muted small">{n} von {BADGES.length}</span>
      </h3>
      <ul className="award-grid">
        {BADGES.map((b) => {
          const has = owned.has(b.id);
          return (
            <li key={b.id} className={`award${has ? ' is-owned' : ''}`} title={b.hint}>
              <span className="award-medal">{has ? b.emoji : '🔒'}</span>
              <strong>{b.name}</strong>
              <span className="muted small">{has ? `+${b.coins} ${theme.currency.emoji}` : b.hint}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
