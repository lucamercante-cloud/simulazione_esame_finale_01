import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { registerLocaleData } from '@angular/common';
import localeIt from '@angular/common/locales/it';
import {
  ApplicationConfig, DEFAULT_CURRENCY_CODE, inject, LOCALE_ID,
  provideAppInitializer, provideBrowserGlobalErrorListeners
} from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { authInterceptor } from './utils/auth.interceptor';
import { errorInterceptor } from './utils/error.interceptor';
import { AuthService } from './services/auth.service';

registerLocaleData(localeIt); // date in italiano (DatePipe)

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // withComponentInputBinding: i parametri della rotta (:id) arrivano come input() del componente
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
    // prima di mostrare l'app recupera l'utente dal token: così al refresh resti loggato
    provideAppInitializer(() => inject(AuthService).fetchUser()),
    { provide: LOCALE_ID, useValue: 'it-IT' },
    { provide: DEFAULT_CURRENCY_CODE, useValue: 'EUR' }
  ]
};
