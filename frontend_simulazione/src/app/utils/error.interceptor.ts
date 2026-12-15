import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject, Injector } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { apiError } from './api-error';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

// UNICO punto in cui gli errori delle API diventano un toast:
// i componenti non devono più mostrare errori, devono solo fermare lo stato di caricamento.
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const injector = inject(Injector);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const toast = injector.get(ToastService);
      const isLogin = req.url.endsWith('/login');

      if (err.status === 401 && !isLogin) {
        // token scaduto o non valido
        injector.get(AuthService).logout();
        toast.error('Sessione scaduta, effettua di nuovo il login');
      } else {
        toast.error(apiError(err));
      }
      return throwError(() => err);
    })
  );
};
