// Tutorial: Kunden kommen vorbei und erklaeren das Spiel – Schritt fuer Schritt.
import { useEffect, type ReactNode } from 'react';
import { theme } from '../theme';
import { Animal } from './scene/Animal';

export const TUT = {
  hallo: 0,
  weg: 1,
  muell: 2,
  abo: 3,
  aboKuendigen: 4,
  garantie: 5,
  foto: 6,
  post: 7,
  glas: 8,
  einrichten: 9,
  kalender: 10,
  belege: 11,
  belohnung: 12,
  statistik: 13,
  helfer: 14,
  zettel: 15,
  schild: 16,
  ende: 17,
} as const;
export const TUT_STEPS = 18;

export interface CoachAction {
  label: string;
  onClick: () => void;
  primary?: boolean;
}

interface Props {
  step: number;
  customerId: string;
  text: ReactNode;
  actions: CoachAction[];
  /** Element, das aufleuchten soll (CSS-Selektor) */
  highlight?: string;
  onSkip: () => void;
}

export function Coach({ step, customerId, text, actions, highlight, onSkip }: Props) {
  // gezeigtes Element hervorheben
  useEffect(() => {
    if (!highlight) return;
    const els = [...document.querySelectorAll<HTMLElement>(highlight)];
    els.forEach((e) => e.classList.add('tut-hl'));
    return () => els.forEach((e) => e.classList.remove('tut-hl'));
  }, [highlight, step]);

  const c = customerId === theme.regular.id ? theme.regular : theme.customers.find((x) => x.id === customerId);
  return (
    <div className="coach" key={step} role="dialog" aria-label="Tutorial">
      <div className="coach-animal">
        <Animal id={customerId} />
      </div>
      <div className="coach-card">
        <div className="coach-head">
          <strong>
            {c?.emoji} {c?.name}
          </strong>
          <span className="coach-dots" aria-label={`Schritt ${step + 1} von ${TUT_STEPS}`}>
            {Array.from({ length: TUT_STEPS }, (_, i) => (
              <i key={i} className={i <= step ? 'on' : ''} />
            ))}
          </span>
        </div>
        <div className="coach-text">{text}</div>
        <div className="coach-actions">
          {actions.map((a) => (
            <button key={a.label} className={`btn ${a.primary ? 'btn-primary' : 'btn-ghost'}`} onClick={a.onClick}>
              {a.label}
            </button>
          ))}
          <button className="coach-skip" onClick={onSkip}>
            Tutorial überspringen
          </button>
        </div>
      </div>
    </div>
  );
}
