import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { JwtService } from '../services/jwt.service';

// aggiunge il token a ogni richiesta
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(JwtService).getToken();
  return next(token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req);
};
