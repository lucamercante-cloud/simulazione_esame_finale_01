import { Injectable } from '@angular/core';

const KEY = 'authToken';

@Injectable({ providedIn: 'root' })
export class JwtService {
  setToken(token: string) {
    localStorage.setItem(KEY, token);
  }

  getToken(): string | null {
    return localStorage.getItem(KEY);
  }

  removeToken() {
    localStorage.removeItem(KEY);
  }
}
