import { mood, patience } from '../domain/logic';
import type { Task } from '../domain/types';
import { theme } from '../theme';

export function PatienceBar({ task, now, compact }: { task: Task; now: number; compact?: boolean }) {
  const m = mood(task, now);
  const p = patience(task, now);
  return (
    <div className={`patience mood-${m} ${compact ? 'compact' : ''}`}>
      {!compact && (
        <span className="patience-label">
          {theme.moodEmoji[m]} Geduld: {theme.moodLabels[m]}
        </span>
      )}
      <div className="patience-track" aria-label={`Geduld ${Math.round(p * 100)} Prozent`}>
        <div className="patience-fill" style={{ width: `${Math.max(4, p * 100)}%` }} />
      </div>
    </div>
  );
}
