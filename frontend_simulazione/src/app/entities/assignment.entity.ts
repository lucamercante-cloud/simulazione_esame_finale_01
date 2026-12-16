import { User } from './user.entity';
import { Course } from './course.entity';

// Allineato con il backend (assignment.entity.ts).
// Il database salva solo questi tre stati...
export type StoredStatus = 'assigned' | 'completed' | 'cancelled';
// ..."scaduto" arriva come flag "expired" (virtual del backend): lo stato mostrato a video li unisce
export type AssignmentStatus = StoredStatus | 'expired';

export const STATUS_LABELS: Record<AssignmentStatus, string> = {
  assigned: 'Assegnato',
  completed: 'Completato',
  expired: 'Scaduto',
  cancelled: 'Annullato'
};

// classe CSS del "tag" colorato per ogni stato
export const STATUS_TAGS: Record<AssignmentStatus, string> = {
  assigned: 'tag-info',
  completed: 'tag-ok',
  expired: 'tag-bad',
  cancelled: 'tag-off'
};

export interface Assignment {
  id: string;
  course: Course;
  employee: User;
  assignedAt: string;
  dueDate: string;
  status: StoredStatus;
  expired: boolean;     // true = ancora "assigned" ma con la scadenza già passata
  completedAt?: string;
}

// stato da mostrare: "scaduto" ha la precedenza su "assegnato"
export const statusOf = (a: Assignment): AssignmentStatus => (a.expired ? 'expired' : a.status);

export interface AssignmentFilters {
  stato?: AssignmentStatus;
  corso?: string;
  categoria?: string;
  dipendente?: string;
  scadenzaDa?: string;
  scadenzaA?: string;
}

// "2026-12-31T23:59:59.999Z" -> "2026-12-31" (le scadenze sono salvate come fine giornata UTC)
export const toDateInput = (iso: string) => iso.slice(0, 10);

// Testo sulla scadenza di una assegnazione ancora aperta: "Scade tra 3 giorni", "Scaduto da 2 giorni"
export function dueText(a: Assignment, now = new Date()): string {
  if (a.status === 'completed' || a.status === 'cancelled') return '';
  const days = Math.ceil((new Date(a.dueDate).getTime() - now.getTime()) / 86_400_000);
  if (days < 0) return `Scaduto da ${-days} ${-days === 1 ? 'giorno' : 'giorni'}`;
  if (days === 0) return 'Scade oggi';
  if (days === 1) return 'Scade domani';
  return `Scade tra ${days} giorni`;
}

export const isLate = (a: Assignment) => a.status === 'completed' && !!a.completedAt && a.completedAt > a.dueDate;
export const canComplete = (a: Assignment) => a.status === 'assigned'; // anche se scaduta
