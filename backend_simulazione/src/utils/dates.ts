// "2026-12-31" (solo data) vale fino alla fine di quel giorno: così una scadenza "oggi" è valida
export function endOfDay(value: string): Date {
    return /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T23:59:59.999Z`) : new Date(value);
}
