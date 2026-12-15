import { HttpErrorResponse } from '@angular/common/http';

// estrae il "message" che manda il backend
export function apiError(err: HttpErrorResponse): string {
  if (err.status === 0) {
    return 'Server non raggiungibile';
  }
  return err.error?.message ?? 'Errore imprevisto';
}
