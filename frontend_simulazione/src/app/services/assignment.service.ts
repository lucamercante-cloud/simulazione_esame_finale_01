import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Assignment, AssignmentFilters } from '../entities/assignment.entity';

@Injectable({ providedIn: 'root' })
export class AssignmentService {
  private http = inject(HttpClient);
  private url = '/api/assegnazioni-corsi';

  list(filters: AssignmentFilters = {}) {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value) params = params.set(key, value);
    }
    return this.http.get<Assignment[]>(this.url, { params });
  }

  detail(id: string) {
    return this.http.get<Assignment>(`${this.url}/${id}`);
  }

  // dueDate: "AAAA-MM-GG" (vale fino a fine giornata)
  add(data: { course: string; employee: string; dueDate: string }) {
    return this.http.post<Assignment>(this.url, data);
  }

  update(id: string, dueDate: string) {
    return this.http.put<Assignment>(`${this.url}/${id}`, { dueDate });
  }

  cancel(id: string) {
    return this.http.put<Assignment>(`${this.url}/${id}/annulla`, {});
  }

  complete(id: string) {
    return this.http.put<Assignment>(`${this.url}/${id}/completa`, {});
  }

  remove(id: string) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
