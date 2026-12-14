// Vorbereitung fuer spaetere automatische Quellen (E-Mail, Kalender, ...).
//
// Jede Quelle liefert TaskDrafts. Diese werden mit createTask(draft, source.id)
// in die Schlange gestellt – genau wie von Hand angelegte Aufgaben.
// Im ersten Prototyp gibt es nur die manuelle Eingabe ueber das Formular.
import type { TaskDraft } from '../domain/types';

export interface TaskSource {
  /** z. B. 'email', 'calendar' */
  id: string;
  name: string;
  /** Neue Aufgaben seit dem letzten Abruf holen */
  fetchNew(): Promise<TaskDraft[]>;
}

export const sources: TaskSource[] = [];
