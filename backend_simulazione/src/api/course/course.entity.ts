export type Course = {
    id: string;
    title: string;
    description: string;
    category: string;
    durationHours: number;
    mandatory: boolean;
    active: boolean;
    // id dei dipendenti a cui il corso è già stato assegnato (non viene restituito dalle API)
    assignedEmployees: string[];
    // virtual: quante assegnazioni ha il corso (utile al frontend per nascondere "Elimina")
    assignmentsCount: number;
};
