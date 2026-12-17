import { useState } from 'react';
import { buyDeco, removeDeco } from '../data/deco';
import { DECO_ITEMS, KIND_LABEL, freeSlot, itemOf, type DecoKind, type PlacedDeco } from '../domain/deco';
import { DecoArt } from './scene/DecoArt';

interface Props {
  balance: number;
  placed: PlacedDeco[];
  onDone: (msg: string) => void;
}

const KINDS: DecoKind[] = ['haengend', 'topf', 'fenster'];

export function DecoShop({ balance, placed, onDone }: Props) {
  const [busy, setBusy] = useState(false);

  const buy = async (id: string) => {
    setBusy(true);
    const r = await buyDeco(id, balance);
    setBusy(false);
    if (r === 'ok') onDone(`🌺 ${itemOf(id)?.name} steht jetzt im Laden`);
  };

  return (
    <div className="deco-shop">
      <p className="deco-balance">
        Im Glas: <strong>{balance}</strong> 🪙
      </p>

      {KINDS.map((kind) => {
        const free = freeSlot(kind, placed);
        return (
          <section key={kind}>
            <h4 className="cal-sub">{KIND_LABEL[kind]}</h4>
            <div className="deco-grid">
              {DECO_ITEMS.filter((i) => i.kind === kind).map((item) => {
                const missing = item.price - balance;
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
