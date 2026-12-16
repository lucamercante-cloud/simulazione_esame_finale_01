import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '../../services/toast.service';
import { ConfirmModalComponent } from '../../components/confirm-modal/confirm-modal.component';
import { CourseRowReferentComponent } from '../../components/course-row-referent/course-row-referent.component';
import { CourseFormModalComponent } from '../../components/course-form-modal/course-form-modal.component';
import { toQueryParams } from '../../utils/query-params';
import { Course, CourseFilters } from '../../entities/course.entity';
import { CourseService } from '../../services/course.service';

@Component({
  selector: 'app-courses-page-referent',
  imports: [ReactiveFormsModule, CourseRowReferentComponent],
  templateUrl: './courses-page-referent.component.html',
  styleUrl: './courses-page-referent.component.css'
})
export class CoursesPageReferentComponent implements OnInit {
  private courseSrv = inject(CourseService);
  private modal = inject(NgbModal);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);
  private destroyRef = inject(DestroyRef);

  courses = signal<Course[]>([]);
  categories = signal<string[]>([]); // per il filtro e i suggerimenti del form
  loading = signal(true);
  total = computed(() => this.courses().length);

  // attivo: '' = tutti, 'true' / 'false' (i valori delle <option> sono testo)
  filters = inject(FormBuilder).nonNullable.group({ categoria: '', attivo: '' });

  ngOnInit() {
    this.loadCategories();

    // L'INDIRIZZO È LA FONTE DEI FILTRI (come nella pagina delle assegnazioni)
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      this.filters.reset({ categoria: params.get('categoria') ?? '', attivo: params.get('attivo') ?? '' }, { emitEvent: false });
      this.load();
    });
    this.filters.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(value =>
      this.router.navigate([], { relativeTo: this.route, queryParams: toQueryParams(value as Record<string, string>), replaceUrl: true })
    );
  }

  load() {
    const { categoria, attivo } = this.filters.getRawValue();
    const filters: CourseFilters = {
      ...(categoria && { categoria }),
      ...(attivo && { attivo: attivo === 'true' })
    };
    this.loading.set(true);
    this.courseSrv.list(filters).subscribe({
      next: courses => { this.courses.set(courses); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  // le categorie esistenti si ricavano dall'elenco completo (senza filtri)
  private loadCategories() {
    this.courseSrv.list().subscribe(courses => {
      this.categories.set([...new Set(courses.map(c => c.category))].sort((a, b) => a.localeCompare(b)));
    });
  }

  // clic sulla riga: assegnazioni di quel corso (filtro "corso" della lista assegnazioni)
  showAssignments(course: Course) {
    this.router.navigate(['/assegnazioni'], { queryParams: { corso: course.id } });
  }

  resetFilters() {
    this.filters.reset({ categoria: '', attivo: '' });
  }

  hasFilters() {
    const { categoria, attivo } = this.filters.getRawValue();
    return !!categoria || !!attivo;
  }

  openForm(course?: Course) {
    const ref = this.modal.open(CourseFormModalComponent, { centered: true, backdrop: 'static' });
    ref.componentInstance.course = course;
    ref.componentInstance.categories = this.categories();
    ref.closed.subscribe(() => { this.load(); this.loadCategories(); });
  }

  deactivate(course: Course) {
    this.confirm(`Disattivare il corso "${course.title}"? Non potrà più essere assegnato ai dipendenti.`, 'Disattiva', () =>
      this.courseSrv.deactivate(course.id).subscribe(() => {
        this.toast.success('Corso disattivato');
        this.load();
      })
    );
  }

  remove(course: Course) {
    this.confirm(`Eliminare definitivamente il corso "${course.title}"?`, 'Elimina', () =>
      this.courseSrv.remove(course.id).subscribe(() => {
        this.toast.success('Corso eliminato');
        this.load();
        this.loadCategories();
      })
    );
  }

  private confirm(message: string, confirmLabel: string, onConfirm: () => void) {
    const ref = this.modal.open(ConfirmModalComponent, { centered: true });
    ref.componentInstance.title = 'Conferma azione';
    ref.componentInstance.message = message;
    ref.componentInstance.confirmLabel = confirmLabel;
    ref.closed.subscribe(onConfirm);
  }
}
