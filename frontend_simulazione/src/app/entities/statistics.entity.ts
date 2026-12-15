// Riga della risposta di GET /api/statistiche/academy
export interface StatisticsRow {
  mese: string;                      // "2026-05"
  categoria: string;
  numeroAssegnazioni: number;
  numeroCompletamenti: number;
  percentualeCompletamento: number;  // 0-100, 2 decimali
}

export interface StatisticsFilters {
  da?: string;          // "AAAA-MM"
  a?: string;           // "AAAA-MM"
  categoria?: string;
  dipendente?: string;
}
