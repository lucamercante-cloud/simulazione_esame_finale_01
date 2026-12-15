// Allineato con il backend (course.entity.ts)
export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  durationHours: number;
  mandatory: boolean;
  active: boolean;
  assignmentsCount: number; // se > 0 il corso non si può eliminare
}

// body di POST / PUT (il backend vuole tutti i campi)
export type CourseData = Pick<Course, 'title' | 'description' | 'category' | 'durationHours' | 'mandatory' | 'active'>;

export interface CourseFilters {
  categoria?: string;
  attivo?: boolean;
}
