import { Course } from '../course/course.entity';
import { User } from '../user/user.entity';

// Stati salvati nel database. assigned = in corso (assegnato e non ancora concluso).
// "Scaduto" NON è uno stato salvato: è il virtual "expired" (assegnato con scadenza passata).
export const ASSIGNMENT_STATUSES = ['assigned', 'completed', 'cancelled'] as const;
export type AssignmentStatus = typeof ASSIGNMENT_STATUSES[number];

// Valori ammessi dal filtro ?stato= (oltre a quelli salvati c'è anche "expired")
export const ASSIGNMENT_FILTER_STATES = [...ASSIGNMENT_STATUSES, 'expired'] as const;
export type AssignmentFilterState = typeof ASSIGNMENT_FILTER_STATES[number];

export type Assignment = {
    id: string;
    course: Course | string;   // string = id, Course = dopo il populate
    employee: User | string;
    assignedAt: Date;
    dueDate: Date;
    status: AssignmentStatus;
    completedAt?: Date;
    // virtual: true se è ancora "assigned" ma la scadenza è già passata
    expired: boolean;
};
