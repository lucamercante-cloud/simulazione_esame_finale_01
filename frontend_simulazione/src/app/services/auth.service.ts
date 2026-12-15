import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, of, tap } from 'rxjs';
import { RegisterData, User, UserRole } from '../entities/user.entity';
import { JwtService } from './jwt.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private jwtSrv = inject(JwtService);
  private router = inject(Router);

  private _currentUser = signal<User | null>(null);
  currentUser = this._currentUser.asReadonly();
  isAuthenticated = computed(() => !!this.currentUser());

  hasRole(role: UserRole) {
    return this.currentUser()?.role === role;
  }

  fetchUser() {
    if (!this.jwtSrv.getToken()) {
      return of(null);
    }
    return this.http.get<User>('/api/utenti/me').pipe(
      tap(user => this._currentUser.set(user)),
      catchError(() => of(null)) // il 401 è già gestito dall'errorInterceptor
    );
  }

  login(email: string, password: string) {
    return this.http.post<{ user: User; token: string }>('/api/utenti/login', { email, password }).pipe(
      tap(res => {
        this.jwtSrv.setToken(res.token);
        this._currentUser.set(res.user);
      })
    );
  }

  register(data: RegisterData) {
    return this.http.post<User>('/api/utenti/register', data);
  }

  logout() {
    this.jwtSrv.removeToken();
    this._currentUser.set(null);
    this.router.navigate(['/login']);
  }
}
