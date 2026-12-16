import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '../../services/toast.service';
import { AssignmentCardEmployeeComponent } from '../../components/assignment-card-employee/assignment-card-employee.component';
import { ConfirmModalComponent } from '../../components/confirm-modal/confirm-modal.component';
import { toQueryParams } from '../../utils/query-params';
import { Assignment, AssignmentFilters, AssignmentStatus, canComplete, STATUS_LABELS } from '../../entities/assignment.entity';
import { AssignmentService } from '../../services/assignment.service';

// Area del dipendente: il backend restituisce SOLO le sue assegnazioni
@Component({
  selector: 'app-courses-page-employee',
  imports: [ReactiveFormsModule, AssignmentCardEmployeeComponent],
  templateUrl: './courses-page-employee.component.html',
  styleUrl: './courses-page-employee.component.css'
})
export class CoursesPageEmployeeComponent implements OnInit {
  private assignmentSrv = inject(AssignmentService);
  private modal = inject(NgbModal);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  assignments = signal<Assignment[]>([]);
  categories = signal<string[]>([]);   // ricavate dalle mie assegnazioni (senza filtri)
  loading = signal(true);
  openCount = computed(() => this.assignments().filter(a => canComplete(a)).length);

  statuses = Object.entries(STATUS_LABELS) as [AssignmentStatus, string][];

  filters = inject(FormBuilder).nonNullable.group({ stato: '', categoria: '', scadenzaDa: '', scadenzaA: '' });

  ngOnInit() {
    this.loadCategories();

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
    this.assignmentSrv.list(this.filters.getRawValue() as AssignmentFilters).subscribe({
      next: list => { this.assignments.set(list); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  private loadCategories() {
    this.assignmentSrv.list().subscribe(list =>
      this.categories.set([...new Set(list.map(a => a.course.category))].sort((a, b) => a.localeCompare(b)))
    );
  }

  hasFilters() {
    return Object.values(this.filters.getRawValue()).some(v => !!v);
  }

  resetFilters() {
    this.filters.reset();
  }

  open(a: Assignment) {
    this.router.navigate(['/miei-corsi', a.id]);
  }

  complete(a: Assignment) {
    const ref = this.modal.open(ConfirmModalComponent, { centered: true });
    ref.componentInstance.title = 'Completa corso';
    ref.componentInstance.message = `Segnare "${a.course.title}" come completato? Verrà registrata la data di oggi.`;
    ref.componentInstance.confirmLabel = 'Segna come completato';
    ref.closed.subscribe(() =>
      this.assignmentSrv.complete(a.id).subscribe(() => {
        this.toast.success('Corso completato');
        this.load();
      })
    );
  }
}
