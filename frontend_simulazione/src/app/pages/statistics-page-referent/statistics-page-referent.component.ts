import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { User } from '../../entities/user.entity';
import { toQueryParams } from '../../utils/query-params';
import { CourseService } from '../../services/course.service';
import { UserService } from '../../services/user.service';
import { StatisticsFilters, StatisticsRow } from '../../entities/statistics.entity';
import { StatisticsService } from '../../services/statistics.service';

@Component({
  selector: 'app-statistics-page-referent',
  imports: [ReactiveFormsModule, DatePipe, DecimalPipe],
  templateUrl: './statistics-page-referent.component.html',
  styleUrl: './statistics-page-referent.component.css'
})
export class StatisticsPageReferentComponent implements OnInit {
  private statisticsSrv = inject(StatisticsService);
  private courseSrv = inject(CourseService);
  private userSrv = inject(UserService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  rows = signal<StatisticsRow[]>([]);
  categories = signal<string[]>([]);
  employees = signal<User[]>([]);
  loading = signal(true);

  // riepilogo calcolato sulle righe mostrate
  totalAssigned = computed(() => this.rows().reduce((sum, r) => sum + r.numeroAssegnazioni, 0));
  totalCompleted = computed(() => this.rows().reduce((sum, r) => sum + r.numeroCompletamenti, 0));
  totalPercentage = computed(() =>
    this.totalAssigned() ? Math.round((this.totalCompleted() / this.totalAssigned()) * 10000) / 100 : 0
  );

  filters = inject(FormBuilder).nonNullable.group({ da: '', a: '', categoria: '', dipendente: '' });

  ngOnInit() {
    this.courseSrv.list().subscribe(courses =>
      this.categories.set([...new Set(courses.map(c => c.category))].sort((a, b) => a.localeCompare(b)))
    );
    this.userSrv.list('dipendente').subscribe(users => this.employees.set(users));

    // l'indirizzo è la fonte dei filtri (vedi AssignmentsPageReferentComponent)
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      const value = Object.fromEntries(Object.keys(this.filters.controls).map(key => [key, params.get(key) ?? '']));
      this.filters.reset(value, { emitEvent: false });
      this.load();
    });
    this.filters.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(value =>
      this.router.navigate([], { relativeTo: this.route, queryParams: toQueryParams(value as Record<string, string>), replaceUrl: true })
    );
  }

  load() {
    this.loading.set(true);
    this.statisticsSrv.academy(this.filters.getRawValue() as StatisticsFilters).subscribe({
      next: rows => { this.rows.set(rows); this.loading.set(false); },
      error: () => { this.rows.set([]); this.loading.set(false); }
    });
  }

  hasFilters() {
    return Object.values(this.filters.getRawValue()).some(v => !!v);
  }

  resetFilters() {
    this.filters.reset();
  }

  // "2026-05" -> data, per mostrare "maggio 2026" con il DatePipe
  monthDate(month: string) {
    return new Date(`${month}-01T00:00:00Z`);
  }
}
