import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { User, UserRole } from '../entities/user.entity';

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);

  // solo i referenti possono chiamarlo (il backend risponde 403 agli altri)
  list(role?: UserRole) {
    let params = new HttpParams();
    if (role) params = params.set('role', role);
    return this.http.get<User[]>('/api/utenti', { params });
  }
}
