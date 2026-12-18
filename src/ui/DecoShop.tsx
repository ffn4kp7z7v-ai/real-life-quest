import { useState } from 'react';
import { buyDeco, removeDeco } from '../data/deco';
import { DECO_ITEMS, KIND_LABEL, itemOf, type DecoKind, type PlacedDeco, type Zone } from '../domain/deco';
import { DecoArt } from './scene/DecoArt';
import { theme } from '../theme';

interface Props {
  balance: number;
  placed: PlacedDeco[];
  /** naechster freier Platz fuer diese Bereiche */
  freeFor: (zones: Zone[]) => string | undefined;
  onDone: (msg: string) => void;
  /** Einrichten-Modus starten */
  onArrange: () => void;
}

const KINDS: DecoKind[] = ['haengend', 'wandbild', 'topf', 'tisch', 'fenster'];

export function DecoShop({ balance, placed, freeFor, onDone, onArrange }: Props) {
  const [busy, setBusy] = useState(false);

  const buy = async (id: string) => {
    setBusy(true);
    const item = itemOf(id);
    const r = await buyDeco(id, balance, item && freeFor(item.zones));
    setBusy(false);
    if (r === 'ok') onDone(`🌺 ${item?.name} ist im Laden – mit 🛠 kannst du es umstellen`);
  };

  return (
    <div className="deco-shop">
      <p className="deco-balance">
        Im Glas: <strong>{balance}</strong> 🪙
      </p>
      <button className="btn btn-ghost btn-block arrange-btn" onClick={onArrange}>
        🛠 Laden einrichten – Deko, Kalender, Glas &amp; Zettel umstellen
      </button>

      {KINDS.map((kind) => {
        return (
          <section key={kind}>
            <h4 className="cal-sub">{KIND_LABEL[kind]}</h4>
            <div className="deco-grid">
              {DECO_ITEMS.filter((i) => i.kind === kind && i.scenes.includes(theme.scene)).map((item) => {
                const missing = item.price - balance;
                const free = freeFor(item.zones);
                return (
                  <div key={item.id} className="deco-card">
                    <DecoArt id={item.id} className={`deco-preview k-${kind}`} />
                    <span className="deco-name">{item.name}</span>
                    <button className="btn btn-primary deco-buy" disabled={busy || missing > 0 || !free} onClick={() => buy(item.id)}>
                      {!free ? 'Kein Platz frei' : missing > 0 ? `Noch ${missing} 🪙` : `${item.price} 🪙 kaufen`}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      {placed.length > 0 && (
        <section>
          <h4 className="cal-sub">In deinem Laden</h4>
          <ul className="cal-list">
            {placed.map((p) => (
              <li key={p.id} className="deco-placed">
                <DecoArt id={p.itemId} className="deco-mini" />
                <span className="cal-text">
                  <strong>{itemOf(p.itemId)?.name}</strong>
                </span>
                <button className="btn btn-ghost small" onClick={() => removeDeco(p.id)}>
                  Wegräumen (+{p.price} 🪙)
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
