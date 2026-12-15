import { DatePipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '../../services/toast.service';
import { ConfirmModalComponent } from '../../components/confirm-modal/confirm-modal.component';
import { toQueryParams } from '../../utils/query-params';
import { User } from '../../entities/user.entity';
import { Course } from '../../entities/course.entity';
import { CourseService } from '../../services/course.service';
import { UserService } from '../../services/user.service';
import { AssignmentFormModalComponent } from '../../components/assignment-form-modal/assignment-form-modal.component';
import { AssignmentDueModalComponent } from '../../components/assignment-due-modal/assignment-due-modal.component';
import { Assignment, AssignmentFilters, AssignmentStatus, isLate, STATUS_LABELS, STATUS_TAGS } from '../../entities/assignment.entity';
import { AssignmentService } from '../../services/assignment.service';

@Component({
  selector: 'app-assignments-page',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './assignments-page.component.html',
  styleUrl: './assignments-page.component.css'
})
export class AssignmentsPageComponent implements OnInit {
  private assignmentSrv = inject(AssignmentService);
  private courseSrv = inject(CourseService);
  private userSrv = inject(UserService);
  private modal = inject(NgbModal);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToastService);
  private destroyRef = inject(DestroyRef);

  assignments = signal<Assignment[]>([]);
  courses = signal<Course[]>([]);     // per il filtro "corso" e per il form
  employees = signal<User[]>([]);     // per il filtro "dipendente"
  loading = signal(true);
  categories = computed(() => [...new Set(this.courses().map(c => c.category))].sort((a, b) => a.localeCompare(b)));
  activeCourses = computed(() => this.courses().filter(c => c.active));

  statuses = Object.entries(STATUS_LABELS) as [AssignmentStatus, string][];
  statusLabel = STATUS_LABELS;
  statusTag = STATUS_TAGS;

  filters = inject(FormBuilder).nonNullable.group({
    stato: '', categoria: '', corso: '', dipendente: '', scadenzaDa: '', scadenzaA: ''
  });

  ngOnInit() {
    this.courseSrv.list().subscribe(courses => this.courses.set(courses));
    this.userSrv.list('dipendente').subscribe(users => this.employees.set(users));

    // L'INDIRIZZO È LA FONTE DEI FILTRI: se cambia (clic da un'altra pagina, ricarica, tasto indietro)
    // i filtri si allineano e la lista si ricarica.
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      const value = Object.fromEntries(Object.keys(this.filters.controls).map(key => [key, params.get(key) ?? '']));
      this.filters.reset(value, { emitEvent: false });
      this.load();
    });

    // ...e quando l'utente cambia un filtro, l'indirizzo si aggiorna (i filtri vuoti spariscono)
    this.filters.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(value =>
      this.router.navigate([], { relativeTo: this.route, queryParams: toQueryParams(value as Record<string, string>), replaceUrl: true })
    );
  }

  load() {
    // i filtri vuoti non vengono mandati (li scarta AssignmentService.list)
    const filters = this.filters.getRawValue() as AssignmentFilters;
    this.loading.set(true);
    this.assignmentSrv.list(filters).subscribe({
      next: list => { this.assignments.set(list); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  hasFilters() {
    return Object.values(this.filters.getRawValue()).some(v => !!v);
  }

  resetFilters() {
    this.filters.reset();
  }

  // si può cambiare scadenza / annullare solo se non è già completata o annullata
  isOpen(a: Assignment) {
    return a.status === 'assigned' || a.status === 'expired';
  }

  isLate = isLate;

  openCreate() {
    const ref = this.modal.open(AssignmentFormModalComponent, { centered: true, backdrop: 'static', size: 'lg' });
    ref.componentInstance.courses = this.activeCourses();
    ref.closed.subscribe(() => { this.load(); this.refreshCourses(); });
  }

  editDue(a: Assignment) {
    const ref = this.modal.open(AssignmentDueModalComponent, { centered: true });
    ref.componentInstance.assignment = a;
    ref.closed.subscribe(() => this.load());
  }

  cancel(a: Assignment) {
    this.confirm(
      `Annullare l'assegnazione di "${a.course.title}" a ${a.employee.fullName}? Il dipendente la vedrà come annullata e il corso non potrà essere riassegnato finché non la elimini.`,
      'Annulla assegnazione',
      () => this.assignmentSrv.cancel(a.id).subscribe(() => { this.toast.success('Assegnazione annullata'); this.load(); })
    );
  }

  remove(a: Assignment) {
    this.confirm(
      `Eliminare definitivamente l'assegnazione di "${a.course.title}" a ${a.employee.fullName}? Il corso potrà essere assegnato di nuovo.`,
      'Elimina',
      () => this.assignmentSrv.remove(a.id).subscribe(() => { this.toast.success('Assegnazione eliminata'); this.load(); this.refreshCourses(); })
    );
  }

  // il numero di assegnazioni dei corsi cambia dopo creazione / eliminazione
  private refreshCourses() {
    this.courseSrv.list().subscribe(courses => this.courses.set(courses));
  }

  private confirm(message: string, confirmLabel: string, onConfirm: () => void) {
    const ref = this.modal.open(ConfirmModalComponent, { centered: true });
    ref.componentInstance.title = 'Conferma azione';
    ref.componentInstance.message = message;
    ref.componentInstance.confirmLabel = confirmLabel;
    ref.closed.subscribe(onConfirm);
  }
}
