import { Course } from '../course/course.entity';
import { User } from '../user/user.entity';

// assigned = in corso (assegnato e non ancora concluso)
export const ASSIGNMENT_STATUSES = ['assigned', 'completed', 'expired', 'cancelled'] as const;
export type AssignmentStatus = typeof ASSIGNMENT_STATUSES[number];

export type Assignment = {
    id: string;
    course: Course | string;   // string = id, Course = dopo il populate
    employee: User | string;
    assignedAt: Date;
    dueDate: Date;
    status: AssignmentStatus;
    completedAt?: Date;
};
