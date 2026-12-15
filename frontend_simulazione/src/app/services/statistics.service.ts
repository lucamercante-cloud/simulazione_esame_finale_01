import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { StatisticsFilters, StatisticsRow } from '../entities/statistics.entity';

@Injectable({ providedIn: 'root' })
export class StatisticsService {
  private http = inject(HttpClient);

  academy(filters: StatisticsFilters = {}) {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value) params = params.set(key, value);
    }
    return this.http.get<StatisticsRow[]>('/api/statistiche/academy', { params });
  }
}
