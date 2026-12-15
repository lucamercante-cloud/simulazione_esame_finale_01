export const USER_ROLES = ['referente', 'dipendente'] as const;
// ruoli scelti dall'utente in registrazione
export const REGISTRABLE_ROLES: UserRole[] = ['referente', 'dipendente'];

export type UserRole = typeof USER_ROLES[number];

export type User = {
    id: string;
    firstName: string;
    lastName: string;
    fullName: string;
    email: string;
    password: string; // hash bcrypt, mai restituito dalle API
    role: UserRole;
};
