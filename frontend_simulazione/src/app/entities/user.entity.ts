// Allineato con il backend (user.entity.ts)
export type UserRole = 'referente' | 'dipendente';

export const ROLE_LABELS: Record<UserRole, string> = {
  referente: 'Referente Academy',
  dipendente: 'Dipendente'
};

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  role: UserRole;
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: UserRole;
}
