import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { User } from '../entities/user.entity';
import { Course, CourseData, CourseFilters } from '../entities/course.entity';

@Injectable({ providedIn: 'root' })
export class CourseService {
  private http = inject(HttpClient);
  private url = '/api/corsi';

  list(filters: CourseFilters = {}) {
    let params = new HttpParams();
    if (filters.categoria) params = params.set('categoria', filters.categoria);
    if (filters.attivo !== undefined) params = params.set('attivo', filters.attivo);
    return this.http.get<Course[]>(this.url, { params });
  }

  // dipendenti a cui il corso non è ancora stato assegnato
  assignableEmployees(id: string) {
    return this.http.get<User[]>(`${this.url}/${id}/dipendenti-assegnabili`);
  }

  add(data: CourseData) {
    return this.http.post<Course>(this.url, data);
  }

  update(id: string, data: CourseData) {
    return this.http.put<Course>(`${this.url}/${id}`, data);
  }

  deactivate(id: string) {
    return this.http.put<Course>(`${this.url}/${id}/disattiva`, {});
  }

  remove(id: string) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
